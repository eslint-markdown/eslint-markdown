/**
 * @fileoverview Type test for `index.ts`.
 */

// --------------------------------------------------------------------------------
// Import
// --------------------------------------------------------------------------------

import { defineConfig } from 'eslint/config';
import js from 'eslint-lumir/js';
import ts from 'eslint-lumir/ts';
import jsx from 'eslint-lumir/jsx';
import tsx from 'eslint-lumir/tsx';
import next from 'eslint-lumir/next';
import json from 'eslint-lumir/json';
import jsonc from 'eslint-lumir/jsonc';
import json5 from 'eslint-lumir/json5';
import md from 'eslint-lumir/md';

// --------------------------------------------------------------------------------
// Test
// --------------------------------------------------------------------------------

// --------------------------------------------------------------------------------
// #region config

js.name satisfies 'lumir/js';
ts.name satisfies 'lumir/ts';
jsx.name satisfies 'lumir/jsx';
tsx.name satisfies 'lumir/tsx';
next.name satisfies 'lumir/next';
json.name satisfies 'lumir/json';
jsonc.name satisfies 'lumir/jsonc';
json5.name satisfies 'lumir/json5';
md.name satisfies 'lumir/md';

defineConfig([md, { rules: { 'md/no-emoji': ['warn', { style: 'gemoji' }] } }]);
// @ts-expect-error -- The emoji style must be 'emoji' or 'gemoji'.
defineConfig([md, { rules: { 'md/no-emoji': ['warn', { style: 'invalid' }] } }]);

defineConfig([md, { settings: { md: { newline: 'CRLF' } } }]);
// @ts-expect-error -- Importing `eslint-lumir/md` should reject invalid newline settings.
defineConfig([md, { settings: { md: { newline: 'invalid' } } }]);

// #endregion config
// --------------------------------------------------------------------------------
