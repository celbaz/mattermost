// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

export type Wallet = {
    user_id: string;
    balance_cents: number;
    currency: string;
    create_at: number;
    update_at: number;
};

export type WalletTransactionType = 'top_up' | 'charge';

export type WalletTransaction = {
    id: string;
    user_id: string;
    type: WalletTransactionType;
    amount_cents: number;
    description?: string;
    create_at: number;
};
