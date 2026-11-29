// SPDX-License-Identifier: GPL-3.0-only
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const ICON_SELECTORS = {
    'shadow-app-grid': [
        '.apps-scroll-view .overview-icon StIcon',
        '.app-folder-dialog .overview-icon StIcon',
    ],
    'shadow-dock': [
        '#dash .overview-icon StIcon',
        '#dashtodockContainer .overview-icon StIcon',
        '.dashtodock .overview-icon StIcon',
        '.dash-to-dock .overview-icon StIcon',
    ],
    'shadow-alt-tab': ['.switcher-list .alt-tab-app StIcon'],
};

function shadowStylesheet(settings) {
    const selectors = Object.entries(ICON_SELECTORS)
        .filter(([key]) => settings.get_boolean(key))
        .flatMap(([, targets]) => targets);
    if (!selectors.length)
        return '';

    const x = settings.get_int('shadow-offset-x');
    const y = settings.get_int('shadow-offset-y');
    const radius = settings.get_int('shadow-radius');
    const opacity = settings.get_double('shadow-opacity');
    return `${selectors.join(',\n')} { icon-shadow: ${x}px ${y}px ${radius}px rgba(0, 0, 0, ${opacity}); }\n`;
}

export default class IconShadowsExtension extends Extension {
    enable() {
        const state = {
            settings: this.getSettings(),
            context: St.ThemeContext.get_for_stage(global.stage),
            sourceId: 0,
            writing: false,
            needsSync: false,
            file: null,
            theme: null,
            css: '',
        };
        this._state = state;
        state.settingsId = state.settings.connect('changed', () => this._schedule(state));
        state.themeId = state.context.connect('changed', () => this._schedule(state));
        this._sync(state);
    }

    disable() {
        const state = this._state;
        this._state = null;
        state.settings.disconnect(state.settingsId);
        state.context.disconnect(state.themeId);
        if (state.sourceId)
            GLib.Source.remove(state.sourceId);
        this._unload(state);
        if (!state.writing && state.file)
            this._delete(state.file);
    }

    _schedule(state) {
        if (state.writing) {
            state.needsSync = true;
            return;
        }
        if (state.sourceId)
            return;
        state.sourceId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 30, () => {
            state.sourceId = 0;
            this._sync(state);
            return GLib.SOURCE_REMOVE;
        });
    }

    _unload(state) {
        if (!state.theme)
            return;
        // A replacement theme may inherit the old theme's custom stylesheets.
        for (const theme of new Set([state.theme, state.context.get_theme()]))
            theme?.unload_stylesheet(state.file);
        state.theme = null;
        state.css = '';
    }

    _sync(state) {
        const css = shadowStylesheet(state.settings);
        const theme = state.context.get_theme();
        if (!css || !theme) {
            this._unload(state);
            return;
        }
        if (state.theme === theme && state.css === css)
            return;

        state.file ??= Gio.File.new_for_path(GLib.build_filenamev([
            GLib.get_tmp_dir(), `icon-shadows-${GLib.uuid_string_random()}.css`,
        ]));
        state.needsSync = false;
        state.writing = true;
        const bytes = new GLib.Bytes(new TextEncoder().encode(css));
        state.file.replace_contents_bytes_async(bytes, null, false, Gio.FileCreateFlags.PRIVATE,
            null, (file, result) => {
                try {
                    file.replace_contents_finish(result);
                    if (this._state === state && !state.needsSync) {
                        this._unload(state);
                        theme.load_stylesheet(file);
                        state.theme = theme;
                        state.css = css;
                    }
                } catch (error) {
                    console.error(`[Icon Shadows] ${error}`);
                } finally {
                    state.writing = false;
                    if (this._state !== state)
                        this._delete(file);
                    else if (state.needsSync)
                        this._schedule(state);
                }
            });
    }

    _delete(file) {
        file.delete_async(GLib.PRIORITY_DEFAULT, null, (source, result) => {
            try {
                source.delete_finish(result);
            } catch (error) {
                if (!error.matches(Gio.IOErrorEnum, Gio.IOErrorEnum.NOT_FOUND))
                    console.error(`[Icon Shadows] ${error}`);
            }
        });
    }
}
