// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useRef} from 'react';
import {FormattedMessage, useIntl} from 'react-intl';
import {CSSTransition} from 'react-transition-group';

import Description from './description';
import PageBody from './page_body';
import PageLine from './page_line';
import SingleColumnLayout from './single_column_layout';
import {Animations, mapAnimationReasonToClass} from './steps';
import type {Form, PreparingWorkspacePageProps} from './steps';
import Title from './title';

import './use_case.scss';

type Props = PreparingWorkspacePageProps & {
    options: Form['useCase'];
    setOption: (option: keyof Form['useCase']) => void;
    className?: string;
};

type UseCaseOption = {
    key: keyof Form['useCase'];
    icon: string;
    label: {id: string; defaultMessage: string};
    description: {id: string; defaultMessage: string};
};

const USE_CASE_OPTIONS: UseCaseOption[] = [
    {
        key: 'channels',
        icon: 'icon-message-text-outline',
        label: {
            id: 'onboarding_wizard.use_case.channels',
            defaultMessage: 'Team communication',
        },
        description: {
            id: 'onboarding_wizard.use_case.channels.description',
            defaultMessage: 'Organize conversations in channels and direct messages',
        },
    },
    {
        key: 'playbooks',
        icon: 'icon-product-playbooks',
        label: {
            id: 'onboarding_wizard.use_case.playbooks',
            defaultMessage: 'Incident response',
        },
        description: {
            id: 'onboarding_wizard.use_case.playbooks.description',
            defaultMessage: 'Run repeatable processes with checklists, triggers and retrospectives',
        },
    },
    {
        key: 'boards',
        icon: 'icon-product-boards',
        label: {
            id: 'onboarding_wizard.use_case.boards',
            defaultMessage: 'Project management',
        },
        description: {
            id: 'onboarding_wizard.use_case.boards.description',
            defaultMessage: 'Track work with kanban boards, tables and calendars',
        },
    },
];

const UseCase = (props: Props) => {
    const {formatMessage} = useIntl();
    const nodeRef = useRef<HTMLDivElement>(null);
    let className = 'UseCase-body';

    if (props.className) {
        className += ' ' + props.className;
    }

    return (
        <CSSTransition
            in={props.show}
            nodeRef={nodeRef}
            timeout={Animations.PAGE_SLIDE}
            classNames={mapAnimationReasonToClass('UseCase', props.transitionDirection)}
            mountOnEnter={true}
            unmountOnExit={true}
        >
            <div
                ref={nodeRef}
                className={className}
            >
                <SingleColumnLayout>
                    <PageLine
                        style={{
                            marginBottom: '50px',
                            marginLeft: '50px',
                            height: 'calc(25vh)',
                        }}
                        noLeft={true}
                    />
                    {props.previous}
                    <Title>
                        <FormattedMessage
                            id={'onboarding_wizard.use_case.title'}
                            defaultMessage='How do you plan to use Mattermost?'
                        />
                    </Title>
                    <Description>
                        <FormattedMessage
                            id={'onboarding_wizard.use_case.description'}
                            defaultMessage='Select all that apply. This helps us set up your workspace with the right defaults.'
                        />
                    </Description>
                    <PageBody>
                        <ul className='UseCase__options'>
                            {USE_CASE_OPTIONS.map((option) => (
                                <li key={option.key}>
                                    <button
                                        type='button'
                                        className={`UseCase__option ${props.options[option.key] ? 'UseCase__option--selected' : ''}`}
                                        aria-pressed={props.options[option.key]}
                                        onClick={() => props.setOption(option.key)}
                                    >
                                        <i className={`icon ${option.icon}`}/>
                                        <span className='UseCase__option-label'>
                                            {formatMessage(option.label)}
                                        </span>
                                        <span className='UseCase__option-description'>
                                            {formatMessage(option.description)}
                                        </span>
                                        {props.options[option.key] && (
                                            <i className='icon icon-check-circle UseCase__option-check'/>
                                        )}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </PageBody>
                    <div>
                        <button
                            className='primary-button'
                            onClick={props.next}
                        >
                            <FormattedMessage
                                id={'onboarding_wizard.next'}
                                defaultMessage='Continue'
                            />
                        </button>
                    </div>
                    <PageLine
                        style={{
                            marginTop: '50px',
                            marginLeft: '50px',
                            height: 'calc(30vh)',
                        }}
                        noLeft={true}
                    />
                </SingleColumnLayout>
            </div>
        </CSSTransition>
    );
};

export default UseCase;
