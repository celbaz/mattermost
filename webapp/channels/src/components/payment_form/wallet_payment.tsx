// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, useEffect, useState} from 'react';
import {FormattedMessage, useIntl} from 'react-intl';
import {useSelector} from 'react-redux';

import type {Wallet, WalletTransaction} from '@mattermost/types/wallet';

import {Client4} from 'mattermost-redux/client';
import {getCurrentUserId} from 'mattermost-redux/selectors/entities/users';

import './wallet_payment.scss';

type Props = {

    // Amount due in cents. When set, the pay button charges it against the wallet.
    amountDueCents?: number;
    chargeDescription?: string;
    onPaid?: (transaction: WalletTransaction) => void;
};

const centsToDollars = (cents: number) => cents / 100;

// Whole dollars only: top-ups are round amounts, and parsing cents from free
// text invites locale bugs.
const parseTopUpDollars = (value: string): number | null => {
    if (!/^\d+$/.test(value)) {
        return null;
    }
    return parseInt(value, 10) * 100;
};

const WalletPayment = ({amountDueCents, chargeDescription, onPaid}: Props) => {
    const {formatNumber} = useIntl();
    const currentUserId = useSelector(getCurrentUserId);

    const [wallet, setWallet] = useState<Wallet | null>(null);
    const [loadError, setLoadError] = useState(false);
    const [topUpValue, setTopUpValue] = useState('');
    const [working, setWorking] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);

    useEffect(() => {
        let stale = false;
        Client4.getWallet(currentUserId).
            then((fetched) => {
                if (!stale) {
                    setWallet(fetched);
                }
            }).
            catch(() => {
                if (!stale) {
                    setLoadError(true);
                }
            });
        return () => {
            stale = true;
        };
    }, [currentUserId]);

    const formatCents = useCallback((cents: number, currency: string) => {
        return formatNumber(centsToDollars(cents), {style: 'currency', currency: currency.toUpperCase()});
    }, [formatNumber]);

    const topUpCents = parseTopUpDollars(topUpValue);

    const topUp = useCallback(async () => {
        if (!wallet || topUpCents === null) {
            return;
        }
        setWorking(true);
        setActionError(null);
        try {
            const transaction = await Client4.topUpWallet(currentUserId, topUpCents);
            setWallet({
                ...wallet,
                balance_cents: wallet.balance_cents + transaction.amount_cents,
                update_at: transaction.create_at,
            });
            setTopUpValue('');
        } catch (error) {
            setActionError((error as Error).message);
        } finally {
            setWorking(false);
        }
    }, [wallet, topUpCents, currentUserId]);

    const pay = useCallback(async () => {
        if (!wallet || !amountDueCents) {
            return;
        }
        setWorking(true);
        setActionError(null);
        try {
            const transaction = await Client4.chargeWallet(currentUserId, amountDueCents, chargeDescription || '');
            setWallet({
                ...wallet,
                balance_cents: wallet.balance_cents - transaction.amount_cents,
                update_at: transaction.create_at,
            });
            onPaid?.(transaction);
        } catch (error) {
            setActionError((error as Error).message);
        } finally {
            setWorking(false);
        }
    }, [wallet, amountDueCents, chargeDescription, currentUserId, onPaid]);

    if (loadError) {
        return (
            <div className='WalletPayment WalletPayment--error'>
                <i className='icon icon-alert-outline'/>
                <FormattedMessage
                    id='wallet_payment.load_error'
                    defaultMessage='Your wallet could not be loaded. Try again later.'
                />
            </div>
        );
    }

    if (!wallet) {
        return (
            <div className='WalletPayment WalletPayment--loading'>
                <FormattedMessage
                    id='wallet_payment.loading'
                    defaultMessage='Loading your wallet…'
                />
            </div>
        );
    }

    const insufficient = Boolean(amountDueCents && wallet.balance_cents < amountDueCents);

    return (
        <div className='WalletPayment'>
            <div className='WalletPayment__balance'>
                <FormattedMessage
                    id='wallet_payment.balance'
                    defaultMessage='Wallet balance: {balance}'
                    values={{balance: formatCents(wallet.balance_cents, wallet.currency)}}
                />
            </div>

            <div className='WalletPayment__top-up'>
                <input
                    type='text'
                    inputMode='numeric'
                    className='WalletPayment__top-up-input'
                    placeholder='25'
                    value={topUpValue}
                    disabled={working}
                    onChange={(e) => setTopUpValue(e.target.value)}
                />
                <button
                    className='btn btn-tertiary'
                    disabled={working || topUpCents === null}
                    onClick={topUp}
                >
                    <FormattedMessage
                        id='wallet_payment.top_up'
                        defaultMessage='Add funds'
                    />
                </button>
            </div>

            {amountDueCents !== undefined && (
                <button
                    className='btn btn-primary WalletPayment__pay'
                    disabled={working || insufficient}
                    onClick={pay}
                >
                    <FormattedMessage
                        id='wallet_payment.pay'
                        defaultMessage='Pay {amount} from wallet'
                        values={{amount: formatCents(amountDueCents, wallet.currency)}}
                    />
                </button>
            )}

            {insufficient && (
                <div className='WalletPayment__insufficient'>
                    <FormattedMessage
                        id='wallet_payment.insufficient'
                        defaultMessage='Your balance does not cover this payment. Add funds first.'
                    />
                </div>
            )}

            {actionError && (
                <div className='WalletPayment__action-error'>
                    <i className='icon icon-alert-outline'/>
                    <span>{actionError}</span>
                </div>
            )}
        </div>
    );
};

export default WalletPayment;
