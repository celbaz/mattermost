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
import type {PreparingWorkspacePageProps} from './steps';
import Title from './title';

import './persona.scss';

type Props = PreparingWorkspacePageProps & {
    role: string;
    setRole: (role: string) => void;
    className?: string;
};

export const PERSONA_ROLES = [
    {
        key: 'engineering',
        label: {
            id: 'onboarding_wizard.persona.engineering',
            defaultMessage: 'Software development',
        },
    },
    {
        key: 'it_operations',
        label: {
            id: 'onboarding_wizard.persona.it_operations',
            defaultMessage: 'IT operations / SRE',
        },
    },
    {
        key: 'security',
        label: {
            id: 'onboarding_wizard.persona.security',
            defaultMessage: 'Security',
        },
    },
    {
        key: 'leadership',
        label: {
            id: 'onboarding_wizard.persona.leadership',
            defaultMessage: 'Leadership / management',
        },
    },
    {
        key: 'other',
        label: {
            id: 'onboarding_wizard.persona.other',
            defaultMessage: 'Something else',
        },
    },
] as const;

const Persona = (props: Props) => {
    const {formatMessage} = useIntl();
    const nodeRef = useRef<HTMLDivElement>(null);
    let className = 'Persona-body';

    if (props.className) {
        className += ' ' + props.className;
    }

    return (
        <CSSTransition
            in={props.show}
            nodeRef={nodeRef}
            timeout={Animations.PAGE_SLIDE}
            classNames={mapAnimationReasonToClass('Persona', props.transitionDirection)}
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
                            id={'onboarding_wizard.persona.title'}
                            defaultMessage='What kind of team are you setting up?'
                        />
                    </Title>
                    <Description>
                        <FormattedMessage
                            id={'onboarding_wizard.persona.description'}
                            defaultMessage='We use this to recommend templates and integrations for your team.'
                        />
                    </Description>
                    <PageBody>
                        <div
                            className='Persona__roles'
                            role='radiogroup'
                        >
                            {PERSONA_ROLES.map((role) => (
                                <button
                                    key={role.key}
                                    type='button'
                                    role='radio'
                                    aria-checked={props.role === role.key}
                                    className={`Persona__role ${props.role === role.key ? 'Persona__role--selected' : ''}`}
                                    onClick={() => props.setRole(role.key)}
                                >
                                    {formatMessage(role.label)}
                                </button>
                            ))}
                        </div>
                    </PageBody>
                    <div>
                        <button
                            className='primary-button'
                            disabled={!props.role}
                            onClick={props.next}
                        >
                            <FormattedMessage
                                id={'onboarding_wizard.next'}
                                defaultMessage='Continue'
                            />
                        </button>
                        <button
                            className='link-style persona-skip-btn'
                            onClick={props.skip}
                        >
                            <FormattedMessage
                                id={'onboarding_wizard.skip-button'}
                                defaultMessage='Skip'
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

export default Persona;
