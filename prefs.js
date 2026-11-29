// SPDX-License-Identifier: GPL-3.0-only
import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class IconShadowsPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        const page = new Adw.PreferencesPage({title: 'Sombras dos ícones', icon_name: 'starred-symbolic'});
        const targets = new Adw.PreferencesGroup({title: 'Onde aplicar'});
        const appearance = new Adw.PreferencesGroup({title: 'Aparência'});
        page.add(targets);
        page.add(appearance);
        window.add(page);
        window.set_default_size(560, 460);

        for (const [key, title] of [
            ['shadow-app-grid', 'Grade e pastas'],
            ['shadow-dock', 'Dock'],
            ['shadow-alt-tab', 'Alt+Tab'],
        ]) {
            const row = new Adw.SwitchRow({title});
            settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
            targets.add(row);
        }

        for (const [key, title, step] of [
            ['shadow-opacity', 'Opacidade', 0.05],
            ['shadow-radius', 'Desfoque (px)', 1],
            ['shadow-offset-x', 'Deslocamento horizontal (px)', 1],
            ['shadow-offset-y', 'Deslocamento vertical (px)', 1],
        ]) {
            const [, [lower, upper]] = settings.settings_schema.get_key(key).get_range().recursiveUnpack();
            const row = new Adw.ActionRow({title});
            const scale = new Gtk.Scale({
                orientation: Gtk.Orientation.HORIZONTAL,
                valign: Gtk.Align.CENTER,
                width_request: 140,
                draw_value: true,
                digits: step < 1 ? 2 : 0,
                adjustment: new Gtk.Adjustment({
                    lower, upper, step_increment: step, page_increment: step * 10,
                }),
            });
            scale.update_property([Gtk.AccessibleProperty.LABEL], [title]);
            settings.bind(key, scale.adjustment, 'value', Gio.SettingsBindFlags.DEFAULT);
            settings.bind_writable(key, scale, 'sensitive', false);
            row.add_suffix(scale);
            appearance.add(row);
        }
    }
}
