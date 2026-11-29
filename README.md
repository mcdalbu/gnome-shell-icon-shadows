# Icon Shadows

Extensão independente para o GNOME Shell que adiciona sombras aos ícones da grade de aplicativos, das pastas, do dock nativo, do Dash to Dock, do Ubuntu Dock e do Alt+Tab.

Nas preferências, escolha onde aplicar a sombra e ajuste a opacidade, o desfoque e os deslocamentos horizontal e vertical. Os três alvos vêm ativados por padrão.

## Instalação

Baixe `icon-shadows@mcda.shell-extension.zip` na [página de releases](https://github.com/mcdalbu/gnome-shell-icon-shadows/releases/latest) e instale:

```sh
gnome-extensions install icon-shadows@mcda.shell-extension.zip
```

Após entrar novamente na sessão do GNOME, ative a extensão e abra as preferências:

```sh
gnome-extensions enable icon-shadows@mcda
gnome-extensions prefs icon-shadows@mcda
```

A extensão declara suporte ao GNOME Shell 45 a 51. Para usar o Icon Shadows junto com o [GNOME Shell Enhanced](https://github.com/mcdalbu/gnome-shell-enhanced), desligue **Ativar sombras dos ícones** nas preferências do Enhanced.

## Desenvolvimento

Execute `make check` para verificar o JavaScript e o esquema GSettings. Execute `make pack` para criar o ZIP em `dist/`. Use o CLI `gnome-extensions`, `glib-compile-schemas` e Node.js.

## Licença

[GPL-3.0-only](LICENSE).
