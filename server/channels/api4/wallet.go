// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

package api4

import (
	"encoding/json"
	"net/http"

	"github.com/mattermost/mattermost/server/public/model"
	"github.com/mattermost/mattermost/server/public/shared/mlog"
)

func (api *API) InitWallet() {
	api.BaseRoutes.User.Handle("/wallet", api.APISessionRequired(getWallet)).Methods(http.MethodGet)
	api.BaseRoutes.User.Handle("/wallet/top_up", api.APISessionRequired(topUpWallet)).Methods(http.MethodPost)
	api.BaseRoutes.User.Handle("/wallet/charge", api.APISessionRequired(chargeWallet)).Methods(http.MethodPost)
}

func getWallet(c *Context, w http.ResponseWriter, r *http.Request) {
	c.RequireUserId()
	if c.Err != nil {
		return
	}

	if !c.App.SessionHasPermissionToUserOrBot(c.AppContext, *c.AppContext.Session(), c.Params.UserId) {
		c.SetPermissionError(model.PermissionEditOtherUsers)
		return
	}

	wallet, appErr := c.App.GetWallet(c.AppContext, c.Params.UserId)
	if appErr != nil {
		c.Err = appErr
		return
	}

	if err := json.NewEncoder(w).Encode(wallet); err != nil {
		c.Logger.Warn("Error while writing response", mlog.Err(err))
	}
}

func topUpWallet(c *Context, w http.ResponseWriter, r *http.Request) {
	c.RequireUserId()
	if c.Err != nil {
		return
	}

	if !c.App.SessionHasPermissionToUserOrBot(c.AppContext, *c.AppContext.Session(), c.Params.UserId) {
		c.SetPermissionError(model.PermissionEditOtherUsers)
		return
	}

	auditRec := c.MakeAuditRecord(model.AuditEventTopUpWallet, model.AuditStatusFail)
	defer c.LogAuditRec(auditRec)

	topUpRequest, err := model.WalletTopUpRequestFromReader(r.Body)
	if err != nil {
		c.SetInvalidParamWithErr("wallet_top_up_request", err)
		return
	}
	model.AddEventParameterAuditableToAuditRec(auditRec, "wallet_top_up_request", topUpRequest)

	if appErr := topUpRequest.IsValid(); appErr != nil {
		c.Err = appErr
		return
	}

	transaction, appErr := c.App.TopUpWallet(c.AppContext, c.Params.UserId, topUpRequest)
	if appErr != nil {
		c.Err = appErr
		return
	}

	auditRec.Success()
	if err := json.NewEncoder(w).Encode(transaction); err != nil {
		c.Logger.Warn("Error while writing response", mlog.Err(err))
	}
}

func chargeWallet(c *Context, w http.ResponseWriter, r *http.Request) {
	c.RequireUserId()
	if c.Err != nil {
		return
	}

	// A charge spends the user's own money, so only the user, never an admin
	// acting on their behalf, can issue one.
	if c.AppContext.Session().UserId != c.Params.UserId {
		c.SetPermissionError(model.PermissionEditOtherUsers)
		return
	}

	auditRec := c.MakeAuditRecord(model.AuditEventChargeWallet, model.AuditStatusFail)
	defer c.LogAuditRec(auditRec)

	chargeRequest, err := model.WalletChargeRequestFromReader(r.Body)
	if err != nil {
		c.SetInvalidParamWithErr("wallet_charge_request", err)
		return
	}
	model.AddEventParameterAuditableToAuditRec(auditRec, "wallet_charge_request", chargeRequest)

	if appErr := chargeRequest.IsValid(); appErr != nil {
		c.Err = appErr
		return
	}

	transaction, appErr := c.App.ChargeWallet(c.AppContext, c.Params.UserId, chargeRequest)
	if appErr != nil {
		c.Err = appErr
		return
	}

	auditRec.Success()
	if err := json.NewEncoder(w).Encode(transaction); err != nil {
		c.Logger.Warn("Error while writing response", mlog.Err(err))
	}
}
