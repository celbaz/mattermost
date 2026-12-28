// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

package model

import (
	"encoding/json"
	"io"
	"net/http"
)

const (
	WalletCurrencyDefault = "usd"

	// Top-ups are bounded so a typo can't create an absurd balance: $5 to $10,000.
	WalletTopUpMinimumCents = int64(500)
	WalletTopUpMaximumCents = int64(1000000)

	WalletTransactionTypeTopUp  = "top_up"
	WalletTransactionTypeCharge = "charge"
)

// Wallet is a per-user prepaid balance that can be charged as a payment method.
type Wallet struct {
	UserId       string `json:"user_id"`
	BalanceCents int64  `json:"balance_cents"`
	Currency     string `json:"currency"`
	CreateAt     int64  `json:"create_at"`
	UpdateAt     int64  `json:"update_at"`
}

// WalletTransaction records one balance movement: a top-up or a charge.
type WalletTransaction struct {
	Id          string `json:"id"`
	UserId      string `json:"user_id"`
	Type        string `json:"type"`
	AmountCents int64  `json:"amount_cents"`
	Description string `json:"description,omitempty"`
	CreateAt    int64  `json:"create_at"`
}

type WalletTopUpRequest struct {
	AmountCents int64 `json:"amount_cents"`
}

func (r *WalletTopUpRequest) IsValid() *AppError {
	if r.AmountCents < WalletTopUpMinimumCents || r.AmountCents > WalletTopUpMaximumCents {
		return NewAppError("WalletTopUpRequest.IsValid", "model.wallet.top_up_amount.app_error", map[string]any{"Min": WalletTopUpMinimumCents, "Max": WalletTopUpMaximumCents}, "", http.StatusBadRequest)
	}
	return nil
}

func (r *WalletTopUpRequest) Auditable() map[string]any {
	return map[string]any{
		"amount_cents": r.AmountCents,
	}
}

func WalletTopUpRequestFromReader(reader io.Reader) (*WalletTopUpRequest, error) {
	var r *WalletTopUpRequest
	if err := json.NewDecoder(reader).Decode(&r); err != nil {
		return nil, err
	}
	return r, nil
}

type WalletChargeRequest struct {
	AmountCents int64  `json:"amount_cents"`
	Description string `json:"description"`
}

func (r *WalletChargeRequest) IsValid() *AppError {
	if r.AmountCents <= 0 {
		return NewAppError("WalletChargeRequest.IsValid", "model.wallet.charge_amount.app_error", nil, "", http.StatusBadRequest)
	}
	return nil
}

func (r *WalletChargeRequest) Auditable() map[string]any {
	return map[string]any{
		"amount_cents": r.AmountCents,
		"description":  r.Description,
	}
}

func WalletChargeRequestFromReader(reader io.Reader) (*WalletChargeRequest, error) {
	var r *WalletChargeRequest
	if err := json.NewDecoder(reader).Decode(&r); err != nil {
		return nil, err
	}
	return r, nil
}
