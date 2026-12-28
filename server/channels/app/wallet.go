// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

package app

import (
	"encoding/json"
	"net/http"

	"github.com/pkg/errors"

	"github.com/mattermost/mattermost/server/public/model"
	"github.com/mattermost/mattermost/server/public/shared/request"
	"github.com/mattermost/mattermost/server/v8/channels/store"
)

// Wallets are stored as one Systems row per user. The balance is small, read
// rarely, and has no queries across users, so a dedicated table isn't worth a
// migration yet; move it to its own store when transactions get a history API.
func walletSystemKey(userID string) string {
	return "Wallet:" + userID
}

// GetWallet returns the user's wallet. A user who never topped up gets an
// empty wallet rather than a not-found error, so callers never special-case it.
func (a *App) GetWallet(rctx request.CTX, userID string) (*model.Wallet, *model.AppError) {
	row, err := a.Srv().Store().System().GetByName(walletSystemKey(userID))
	if err != nil {
		var nfErr *store.ErrNotFound
		if errors.As(err, &nfErr) {
			now := model.GetMillis()
			return &model.Wallet{
				UserId:   userID,
				Currency: model.WalletCurrencyDefault,
				CreateAt: now,
				UpdateAt: now,
			}, nil
		}
		return nil, model.NewAppError("GetWallet", "app.wallet.get.app_error", nil, "", http.StatusInternalServerError).Wrap(err)
	}

	var wallet model.Wallet
	if err := json.Unmarshal([]byte(row.Value), &wallet); err != nil {
		return nil, model.NewAppError("GetWallet", "app.wallet.get.app_error", nil, "", http.StatusInternalServerError).Wrap(err)
	}
	return &wallet, nil
}

func (a *App) saveWallet(wallet *model.Wallet) *model.AppError {
	js, err := json.Marshal(wallet)
	if err != nil {
		return model.NewAppError("saveWallet", "app.wallet.save.app_error", nil, "", http.StatusInternalServerError).Wrap(err)
	}
	if err := a.Srv().Store().System().SaveOrUpdate(&model.System{
		Name:  walletSystemKey(wallet.UserId),
		Value: string(js),
	}); err != nil {
		return model.NewAppError("saveWallet", "app.wallet.save.app_error", nil, "", http.StatusInternalServerError).Wrap(err)
	}
	return nil
}

func (a *App) TopUpWallet(rctx request.CTX, userID string, topUpRequest *model.WalletTopUpRequest) (*model.WalletTransaction, *model.AppError) {
	wallet, appErr := a.GetWallet(rctx, userID)
	if appErr != nil {
		return nil, appErr
	}

	wallet.BalanceCents += topUpRequest.AmountCents
	wallet.UpdateAt = model.GetMillis()
	if appErr := a.saveWallet(wallet); appErr != nil {
		return nil, appErr
	}

	return &model.WalletTransaction{
		Id:          model.NewId(),
		UserId:      userID,
		Type:        model.WalletTransactionTypeTopUp,
		AmountCents: topUpRequest.AmountCents,
		CreateAt:    wallet.UpdateAt,
	}, nil
}

func (a *App) ChargeWallet(rctx request.CTX, userID string, chargeRequest *model.WalletChargeRequest) (*model.WalletTransaction, *model.AppError) {
	wallet, appErr := a.GetWallet(rctx, userID)
	if appErr != nil {
		return nil, appErr
	}

	if wallet.BalanceCents < chargeRequest.AmountCents {
		return nil, model.NewAppError("ChargeWallet", "app.wallet.insufficient_funds.app_error", map[string]any{"BalanceCents": wallet.BalanceCents}, "", http.StatusPaymentRequired)
	}

	wallet.BalanceCents -= chargeRequest.AmountCents
	wallet.UpdateAt = model.GetMillis()
	if appErr := a.saveWallet(wallet); appErr != nil {
		return nil, appErr
	}

	return &model.WalletTransaction{
		Id:          model.NewId(),
		UserId:      userID,
		Type:        model.WalletTransactionTypeCharge,
		AmountCents: chargeRequest.AmountCents,
		Description: chargeRequest.Description,
		CreateAt:    wallet.UpdateAt,
	}, nil
}
