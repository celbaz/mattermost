// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

package model

import (
	"encoding/json"
	"io"
)

// CompleteOnboardingRequest describes parameters of the requested plugin.
type CompleteOnboardingRequest struct {
	Organization   string   `json:"organization"`       // Organization is the name of the organization
	InstallPlugins []string `json:"install_plugins"`    // InstallPlugins is a list of plugins to be installed
	SiteURL        string   `json:"site_url,omitempty"` // SiteURL is saved as ServiceSettings.SiteURL if none is set yet
	UseCase        []string `json:"use_case,omitempty"` // UseCase is what the admin said the workspace is for (channels, playbooks, boards)
	Persona        string   `json:"persona,omitempty"`  // Persona is the kind of team the admin said they are setting up
}

func (r *CompleteOnboardingRequest) Auditable() map[string]any {
	return map[string]any{
		"install_plugins": r.InstallPlugins,
		"site_url":        r.SiteURL,
		"use_case":        r.UseCase,
		"persona":         r.Persona,
	}
}

// CompleteOnboardingRequest decodes a json-encoded request from the given io.Reader.
func CompleteOnboardingRequestFromReader(reader io.Reader) (*CompleteOnboardingRequest, error) {
	var r *CompleteOnboardingRequest
	err := json.NewDecoder(reader).Decode(&r)
	if err != nil {
		return nil, err
	}

	return r, nil
}
