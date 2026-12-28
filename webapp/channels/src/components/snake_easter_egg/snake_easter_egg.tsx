// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect, useState} from 'react';

import SnakeGame from './snake_game';

const TRIGGER_WORD = 'snake';

// SnakeEasterEgg watches keystrokes anywhere in the app and opens a playable
// game of Snake once the word "snake" is typed. It listens on window rather
// than any input so the egg hatches in the message box, a search field, or
// nowhere in particular.
const SnakeEasterEgg = () => {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (open) {
            return undefined;
        }

        let buffer = '';
        const onKeyDown = (e: KeyboardEvent) => {
            // Shortcuts like Cmd+S are commands, not spelling.
            if (e.metaKey || e.ctrlKey || e.altKey) {
                buffer = '';
                return;
            }
            if (e.key.length !== 1 || !(/[a-z]/i).test(e.key)) {
                buffer = '';
                return;
            }
            buffer = (buffer + e.key.toLowerCase()).slice(-TRIGGER_WORD.length);
            if (buffer === TRIGGER_WORD) {
                buffer = '';
                setOpen(true);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open]);

    if (!open) {
        return null;
    }

    return <SnakeGame onClose={() => setOpen(false)}/>;
};

export default SnakeEasterEgg;
