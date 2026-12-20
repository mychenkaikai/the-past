# Desktop icon sources

Historical Windows interface artwork; rights remain with the respective owners. Archive hosting does not imply ownership or a new license.

Catalog: https://github.com/limehawk/windows-icon-archive

- `src/assets/desktop/xp/computer.png`: https://cdn.jsdelivr.net/gh/softwarehistorysociety/XPIcons@main/XP/MyComputer.png
- `src/assets/desktop/xp/folder.png`: https://cdn.jsdelivr.net/gh/softwarehistorysociety/XPIcons@main/XP/MyDocuments.png
- `src/assets/desktop/xp/documents.png`: https://cdn.jsdelivr.net/gh/softwarehistorysociety/XPIcons@main/XP/MyDocuments.png
- `src/assets/desktop/xp/pictures.png`: https://cdn.jsdelivr.net/gh/softwarehistorysociety/XPIcons@main/XP/MyPictures.png
- `src/assets/desktop/xp/network.png`: https://cdn.jsdelivr.net/gh/softwarehistorysociety/XPIcons@main/XP/MyNetworkPlaces.png
- `src/assets/desktop/xp/recycle.png`: https://cdn.jsdelivr.net/gh/softwarehistorysociety/XPIcons@main/XP/RecycleBin%28empty%29.png
- `src/assets/desktop/xp/person.png`: https://cdn.jsdelivr.net/gh/softwarehistorysociety/XPIcons@main/XP/UserAccounts.png
- `src/assets/desktop/xp/paint.png`: https://cdn.jsdelivr.net/gh/softwarehistorysociety/XPIcons@main/XP/Paint.png
- `src/assets/desktop/xp/music.png`: https://cdn.jsdelivr.net/gh/softwarehistorysociety/XPIcons@main/XP/MyMusic.png
- `win98/computer.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_computer_explorer.ico
- `win98/folder.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_closed.ico
- `win98/documents.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_open_file_mydocs.ico
- `win98/pictures.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_image_old_jpeg.ico
- `win98/network.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_network_normal_two_pcs.ico
- `win98/recycle.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_recycle_bin_empty.ico
- `win98/person.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_users.ico
- `win98/paint.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_display_properties.ico
- `win98/music.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_multimedia.ico
- `win2000/computer.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_my_computer.ico
- `win2000/folder.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_folder_closed.ico
- `win2000/documents.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_my_documents.ico
- `win2000/pictures.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_jpeg_image.ico
- `win2000/network.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_network_neighborhood.ico
- `win2000/recycle.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_recycle_bin_empty.ico
- `win2000/person.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_control_panel.ico
- `win2000/paint.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_control_panel.ico
- `win2000/music.ico`: https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_cd_audio.ico

XP PNG originals are stored in src/assets/desktop/xp and resized by the Astro image pipeline for each display size. The classic ICO files retain their embedded size variants.

## Windows 98 SE shell

`src/assets/desktop/win98-shell.png` packs the original indexed-color entries from
[the Windows icon archive](https://github.com/trapd00r/win95-winxp_icons).
Each column is 32 pixels wide. The upper row contains the 32px bitmap, the lower
row its separate 16px counterpart, aligned left. The icon mask determines
transparency. Colors use the ICO palette without resampling. The corresponding
CSS offsets are in `src/styles/win98-icons.css`.

| Slot | Source file | Bits per pixel, 16px / 32px |
| --- | --- | --- |
| pc | [w98_computer_explorer.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_computer_explorer.ico) | 8 / 8 |
| docs | [w98_directory_open_file_mydocs.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_open_file_mydocs.ico) | 8 / 8 |
| ie | [w98_msie1.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_msie1.ico) | 8 / 8 |
| network | [w98_network_normal_two_pcs.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_network_normal_two_pcs.ico) | 8 / 8 |
| bin | [w98_recycle_bin_empty.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_recycle_bin_empty.ico) | 8 / 8 |
| msn | [w98_msn2.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_msn2.ico) | 8 / 8 |
| case | [w98_briefcase.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_briefcase.ico) | 8 / 8 |
| folder | [w98_directory_closed.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_closed.ico) | 8 / 8 |
| mail | [w98_outlook_express.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_outlook_express.ico) | 8 / 8 |
| connect | [w98_internet_connection_wiz.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_internet_connection_wiz.ico) | 8 / 8 |
| shortcut | [w98_overlay_shortcut.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_overlay_shortcut.ico) | 4 / 4 |
| desk | [w98_desktop.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_desktop.ico) | 8 / 8 |
| flag | [w98_windows.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_windows.ico) | 4 / 4 |
| tour | [w98_windows_slanted.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_windows_slanted.ico) | 4 / 4 |
| update | [w98_windows_update_large.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_windows_update_large.ico) | 4 / 4 |
| programs | [w98_directory_program_group_small.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_program_group_small.ico) | 4 / 4 |
| favorites | [w98_directory_favorites_small.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_favorites_small.ico) | 4 / 4 |
| recent | [w98_directory_open_cabinet.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_open_cabinet.ico) | 4 / 4 |
| settings | [w98_settings_gear.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_settings_gear.ico) | 4 / 4 |
| find | [w98_search_file_2.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_search_file_2.ico) | 4 / 4 |
| help | [w98_help_book_small.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_help_book_small.ico) | 4 / 4 |
| run | [w98_application_hourglass_small.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_application_hourglass_small.ico) | 4 / 4 |
| logout | [w98_key_win.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_key_win.ico) | 4 / 4 |
| power | [w98_shut_down_normal.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_shut_down_normal.ico) | 4 / 4 |
| floppy | [w98_floppy_drive_3-5.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_floppy_drive_3-5.ico) | 8 / 8 |
| disk | [w98_hard_disk_drive.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_hard_disk_drive.ico) | 8 / 8 |
| cd | [w98_cd_drive.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_cd_drive.ico) | 8 / 8 |
| printers | [w98_directory_printer.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_printer.ico) | 8 / 8 |
| control | [w98_directory_control_panel.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_control_panel.ico) | 8 / 8 |
| dial | [w98_directory_dial-up_networking.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_dial-up_networking.ico) | 8 / 8 |
| schedule | [w98_directory_sched_tasks.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_sched_tasks.ico) | 8 / 8 |
| web | [w98_network_drive_world.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_network_drive_world.ico) | 4 / 4 |
| display | [w98_display_properties.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_display_properties.ico) | 8 / 8 |
| explorer | [w98_directory_explorer.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_explorer.ico) | 8 / 8 |
| page | [w98_html.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_html.ico) | 8 / 8 |
| date | [w98_time_and_date.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_time_and_date.ico) | 8 / 8 |
| volume | [w98_loudspeaker_rays.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_loudspeaker_rays.ico) | 4 / 4 |
| ieQuick | [w98_msie2.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_msie2.ico) | 8 / 8 |
| networkTray | [w98_conn_pcs_no_network.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_conn_pcs_no_network.ico) | 4 / — |
| printer | [w98_printer.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_printer.ico) | 8 / 8 |
| note | [w98_notepad_file.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_notepad_file.ico) | 4 / 4 |
| directory | [w98_directory_program_group.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_program_group.ico) | 8 / 8 |
| search | [w98_search_directory.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_search_directory.ico) | 8 / 8 |
| clock | [w98_calendar.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_calendar.ico) | 8 / 8 |

## Windows 2000 Professional SP4

`win2000-shell.png` uses the same column order as `win98-shell.png`. Each
16 px glyph is a separate entry from the icon file. Some applications and
the Start flag share Windows 98 artwork. The slots below include the
archive file names and bit depths.

| Slot | Source file | Bits per pixel, 16px / 32px |
| --- | --- | --- |
| pc | [w2k-my_computer.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k-my_computer.ico) | 8 / 8 |
| docs | [w2k_my_documents.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_my_documents.ico) | 8 / 8 |
| ie | [w2k_the_internet.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_the_internet.ico) | 8 / 8 |
| network | [w2k_network_3.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_network_3.ico) | 8 / 8 |
| bin | [w2k_dustbin2.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_dustbin2.ico) | 8 / 8 |
| msn | [w98_msn2.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_msn2.ico) | 8 / 8 |
| case | [w98_briefcase.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_briefcase.ico) | 8 / 8 |
| folder | [w2k_folder_closed.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_folder_closed.ico) | 8 / 8 |
| mail | [w98_outlook_express.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_outlook_express.ico) | 8 / 8 |
| connect | [w98_internet_connection_wiz.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_internet_connection_wiz.ico) | 8 / 8 |
| shortcut | [w98_overlay_shortcut.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_overlay_shortcut.ico) | 4 / 4 |
| desk | [w2k-desktop.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k-desktop.ico) | 8 / 8 |
| flag | [w98_windows.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_windows.ico) | 4 / 4 |
| tour | [w98_windows_slanted.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_windows_slanted.ico) | 4 / 4 |
| update | [w2k_wupdate_1.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_wupdate_1.ico) | 8 / 8 |
| programs | [w2k_programs.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_programs.ico) | 8 / 8 |
| favorites | [w98_directory_favorites_small.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_favorites_small.ico) | 8 / 8 |
| recent | [w2k-documents.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k-documents.ico) | 8 / 8 |
| settings | [w2k_settings.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_settings.ico) | 8 / 8 |
| find | [w2k_find.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_find.ico) | 8 / 8 |
| help | [w2k-help.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k-help.ico) | 8 / 8 |
| run | [w2k_hourglass.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_hourglass.ico) | 8 / 8 |
| logout | [w98_key_win.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_key_win.ico) | 8 / 8 |
| power | [w2k_shut_down.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_shut_down.ico) | 8 / 8 |
| floppy | [w2k_floppy_2.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_floppy_2.ico) | 8 / 8 |
| disk | [w2k_hard_drive.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_hard_drive.ico) | 8 / 8 |
| cd | [w2k_cd-rom_drive.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_cd-rom_drive.ico) | 8 / 8 |
| printers | [w2k_printers.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_printers.ico) | 8 / 8 |
| control | [w2k-settings.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k-settings.ico) | 8 / 8 |
| dial | [w2k_dial_up.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_dial_up.ico) | 8 / 8 |
| schedule | [w2k_scheduled_tasks.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_scheduled_tasks.ico) | 8 / 8 |
| web | [w98_network_drive_world.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_network_drive_world.ico) | 4 / 4 |
| display | [w98_display_properties.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_display_properties.ico) | 8 / 8 |
| explorer | [w98_directory_explorer.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_explorer.ico) | 8 / 8 |
| page | [w98_html.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_html.ico) | 8 / 8 |
| date | [w98_time_and_date.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_time_and_date.ico) | 8 / 8 |
| volume | [w2k_sndvol_5.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_sndvol_5.ico) | 4 / 4 |
| ieQuick | [w2k_internet_explorer.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_internet_explorer.ico) | 8 / 8 |
| networkTray | [w98_conn_pcs_no_network.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_conn_pcs_no_network.ico) | 4 / — |
| printer | [w2k_printer.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_printer.ico) | 8 / 8 |
| note | [w2k_notepad_1.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_notepad_1.ico) | 4 / 4 |
| directory | [w98_directory_program_group.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_directory_program_group.ico) | 8 / 8 |
| search | [w2k_search.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_search.ico) | 8 / 8 |
| clock | [w98_calendar.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w98_calendar.ico) | 8 / 8 |
| nearby | [w2k_workgroup.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_workgroup.ico) | 4 / 4 |
| entire | [w2k_entire_network.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_entire_network.ico) | 8 / 8 |
| host | [w2k_network_computer.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_network_computer.ico) | 8 / 8 |
| share | [w2k_network_folders.ico](https://cdn.jsdelivr.net/gh/trapd00r/win95-winxp_icons@master/icons/w2k_network_folders.ico) | 8 / 8 |

## Luna, Aero and Leopard

The archive paths in this section identify the source artwork, with historic
system graphics belonging to their respective owners. The names at the start
of each path refer to these revisions.

- `vista` — [holylance98/WinVistaIcons](https://github.com/holylance98/WinVistaIcons/tree/c90fb23b6ac0c2f02875a5bc698824bba2436eb1)
- `xp` — [softwarehistorysociety/XPIcons](https://github.com/softwarehistorysociety/XPIcons/tree/3887f20148463a100b2cc6fb053fc620fefd0858)
- `assets` — [bartekl1/windows-ui-assets](https://github.com/bartekl1/windows-ui-assets/tree/21970f48b8f66b4d44742cb30388c1454512d681)
- `ryos` — [ryokun6/ryos](https://github.com/ryokun6/ryos/tree/42be7b4c6f53be697dbe64901353478b92529f31)
- `aeroart` — [wieslawsoltes/WinVista](https://github.com/wieslawsoltes/WinVista/tree/47853a43261a27ec26225f16b8cabd8fe986bce2)
- `lunaart` — [ShizukuIchi/winXP](https://github.com/ShizukuIchi/winXP/tree/856bb554b3667f62078010b4cee10cc2645761e1)

Wallpapers are stored as WebP files in `src/assets/desktop`.

- `bliss.webp` — `assets/Wallpapers/Windows XP/Desktop/Bliss.bmp`
- `aurora.webp` — `assets/Wallpapers/Windows Vista/Desktop/img24.jpg`
- `leopard.webp` — `ryos/public/wallpapers/photos/nature/aurora.jpg`
- `slideshow.webp` — `aeroart/public/assets/lake.jpg`
- `xp-user.webp` — `lunaart/src/assets/windowsIcons/user.png`
- `vista-user.webp` — `ryos/public/user-pictures/flowers/flower.png` (a similar flower tile)
- `vista-start.png` — `aeroart/public/assets/start-orb.png`

`xp-icons.webp` and `vista-icons.webp` each have eight columns and six rows
of 48 px cells. Vista resources with an ICO extension use the embedded
32-bit image. `leopard-icons.webp` has six columns and four rows of 96 px
cells. The position of each cell is in `src/styles/period-icons.css`.
The Mac sheet uses artwork from adjacent releases where a matching Leopard
asset was unavailable. The iCal and iTunes cells are from the site's existing
`dock.webp` illustration. Spaces uses CSS. The system panels retain the
site's SVG artwork.

| Slot | XP | Vista | Mac OS X |
| --- | --- | --- | --- |
| computer | `xp/XP/MyComputer.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON109_1.ico` | — |
| folder | `xp/XP/FolderClosed.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON3_1.ico` | `ryos/public/icons/macosx/folder.png` |
| documents | `xp/XP/MyDocuments.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON112_1.ico` | `ryos/public/resources/macos-icon-catalogs/lion/folders/documents-folder-icon.png` |
| pictures | `xp/XP/MyPictures.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON113_1.ico` | — |
| music | `xp/XP/MyMusic.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON108_1.ico` | — |
| network | `xp/XP/MyNetworkPlaces.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON25_1.ico` | `ryos/public/resources/macos-icon-catalogs/lion/devices/com-apple-imac-aluminum-20.png` |
| recycle | `xp/XP/RecycleBin(empty).png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON55_1.ico` | — |
| person | `xp/XP/UserAccounts.png` | `vista/User/User003-0.png` | — |
| paint | `xp/XP/Paint.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON151_1.ico` | — |
| control | `xp/XP/ControlPanel.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON27_1.ico` | — |
| system | `xp/XP/SystemProperties.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON80_1.ico` | `ryos/public/resources/macos-icon-catalogs/lion/folders/system-folder-icon.png` |
| help | `xp/XP/HelpandSupport.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON99_1.ico` | — |
| search | `xp/XP/Search.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON177_1.ico` | `ryos/public/resources/macos-icon-catalogs/tiger/applications/sherlock.png` |
| run | `xp/XP/Run.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON100_1.ico` | — |
| welcome | `xp/XP/TourXP.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON112_1.ico` | — |
| recent | `xp/XP/RecentDocuments.png` | `assets/Icons/Windows Vista/ico/shell32.dll/ICON21_1.ico` | — |
| ie | `xp/XP/InternetExplorer6.png` | `aeroart/public/assets/icons/ie.png` | — |
| mail | `xp/XP/OutlookExpress.png` | `aeroart/public/assets/icons/mail.png` | `ryos/public/resources/macos-icon-catalogs/lion/applications/mail.png` |
| msn | `xp/XP/MSN.png` | — | — |
| player | `xp/XP/WindowsMediaPlayer9.png` | `aeroart/public/assets/icons/media.png` | — |
| movie | `xp/XP/WindowsMovieMaker.png` | `vista/Media/Media009-0.png` | — |
| messenger | `xp/XP/WindowsMessenger.png` | `vista/Media/LM001-0.png` | — |
| transfer | `xp/XP/FileandSettingsTransferWizard.png` | — | — |
| games | `xp/XP/GameController.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON14_1.ico` | — |
| print | `xp/XP/PrintersandFaxes.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON51_1.ico` | — |
| desktop | `xp/XP/Desktop.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON110_1.ico` | `ryos/public/icons/macosx/desktop.png` |
| disk | `xp/XP/LocalDisk.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON36_1.ico` | `ryos/public/icons/macosx/disk.png` |
| optical | `xp/XP/OpticalDrive.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON37_1.ico` | — |
| floppy | `xp/XP/FloppyDisk.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON28_1.ico` | — |
| shared | `xp/XP/FolderClosed.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON178_1.ico` | — |
| up | `xp/XP/Up.png` | `assets/Icons/Windows Vista/ico/shell32.dll/ICON46_1.ico` | — |
| folders | `xp/XP/FolderView.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON3_1.ico` | — |
| views | `xp/XP/IconView.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON15_1.ico` | — |
| back | `xp/XP/Back.png` | — | — |
| forward | `xp/XP/Forward.png` | — | — |
| power | `xp/XP/Power.png` | `assets/Icons/Windows Vista/ico/shell32.dll/ICON28_1.ico` | — |
| logout | `xp/XP/Logout.png` | `assets/Icons/Windows Vista/ico/shell32.dll/ICON45_1.ico` | — |
| flag | `lunaart/src/assets/windowsIcons/windows-off.png` | `vista/Tray/Tray001-0.png` | — |
| check | `xp/XP/explorerproperties.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON149_1.ico` | — |
| users | `xp/XP/UserAccounts.png` | `assets/Icons/Windows Vista/ico/imageres.dll/ICON79_1.ico` | `ryos/public/resources/macos-icon-catalogs/lion/folders/users-folder-icon.png` |
| center | — | `vista/Windows/Window027-0.png` | — |
| meeting | — | `vista/Media/LM004-0.png` | — |
| dvd | — | `assets/Icons/Windows Vista/ico/imageres.dll/ICON37_1.ico` | — |
| switch | — | `vista/Windows/Window026-0.png` | — |
| volume | — | `vista/Tray/Tray089-0.png` | — |
| connect | — | `vista/Tray/Tray111-0.png` | — |
| shield | — | `assets/Icons/Windows Vista/ico/imageres.dll/ICON78_1.ico` | — |
| lock | — | `assets/Icons/Windows Vista/ico/imageres.dll/ICON59_1.ico` | — |
| finder | — | — | `ryos/public/resources/macos-icon-catalogs/lion/applications/finder-icon.png` |
| dashboard | — | — | `ryos/public/resources/macos-icon-catalogs/tiger/applications/dashboard.png` |
| contacts | — | — | `ryos/public/resources/macos-icon-catalogs/tiger/applications/address-book.png` |
| photos | — | — | `ryos/public/resources/macos-icon-catalogs/panther/applications/iphoto.png` |
| clock | — | — | `ryos/public/resources/macos-icon-catalogs/lion/applications/time-machine.png` |
| trash | — | — | `ryos/public/icons/macosx/trash-empty.png` |
| applications | — | — | `ryos/public/resources/macos-icon-catalogs/lion/folders/applications-folder-icon.png` |
| library | — | — | `ryos/public/resources/macos-icon-catalogs/lion/folders/library-folder-icon.png` |
| downloads | — | — | `ryos/public/resources/macos-icon-catalogs/lion/folders/downloads-folder.png` |
| media | — | — | `ryos/public/icons/macosx/cdrom.png` |
| user | — | — | `ryos/public/resources/macos-icon-catalogs/lion/folders/home-folder-icon.png` |
| site | — | — | `ryos/public/icons/macosx/ie-site.png` |
| prefs | — | — | `ryos/public/resources/macos-icon-catalogs/lion/applications/pref-app.png` |
| chat | — | — | `ryos/public/resources/macos-icon-catalogs/tiger/applications/ichat.png` |
| safari | — | — | `ryos/public/resources/macos-icon-catalogs/lion/applications/safari.png` |

## Period-specific windows and browser toolbars

- `xp-tour.webp` and `xp-tour-icon.png` preserve the original dimensions of the [Tour side panel](https://logonoff.co/projects/windowsxptour/img/side.png) and [title icon](https://logonoff.co/projects/windowsxptour/img/touricon.png) archived with the [Windows XP Tour Simulator](https://logonoff.co/projects/windowsxptour/).
- `xp-tools.png` packs 24 px icons from the [XP archive](https://github.com/softwarehistorysociety/XPIcons/tree/3887f20148463a100b2cc6fb053fc620fefd0858/XP). Left to right the source PNGs are Back, Forward, IEStop, IERefresh, IEHome, Search, Favorites, IEMedia, IEHistory, Email, Printer, IEEdit, Go, InternetExplorer6, InternetShortcut, Up, FolderView and IEEncoding.
- `xp-flag.png` is the [Luna flag](https://github.com/ShizukuIchi/winXP/blob/856bb554b3667f62078010b4cee10cc2645761e1/src/assets/windowsIcons/windows-off.png).
- `vista-computer.webp`, `vista-disk.webp` and `vista-dvd.webp` use the large entries of [Vista imageres.dll](https://github.com/bartekl1/windows-ui-assets/tree/21970f48b8f66b4d44742cb30388c1454512d681/Icons/Windows%20Vista/ico/imageres.dll) ICO files 109, 36 and 37. The Welcome Center beams, Vista program tiles and IE7 control glyphs are site-drawn SVGs.
- The Dock uses the [Leopard Aqua Blue background](https://github.com/ryokun6/ryos/blob/42be7b4c6f53be697dbe64901353478b92529f31/public/wallpapers/photos/aqua/0-leopard-aqua_blue.jpg) as a stack thumbnail and [the stacked photo icon](https://github.com/ryokun6/ryos/blob/42be7b4c6f53be697dbe64901353478b92529f31/public/icons/macosx/preview.png) for the photo collection. The RTF stack and Spaces tiles are site-drawn SVGs.

## Desktop programs

The application windows are HTML and CSS. Period images are individual assets, with rights retained by their respective creators.

- [Windows Live Messenger archive](https://github.com/androidWG/WLMOnline/tree/aa21930ae3de7202a74b882a2b0b62d3920c410d/assets) supplies the Messenger header, toolbar, chat strip, status icons and banner. The 24 px cells in `im-tools.webp` follow the chat-window files 1441, 1442, 1443, 1444, 1447, 268, 1487 and 414, the contacts-window files 1131, 1132, 1480, 1484, 329, 1024, 595 and 978, the general Live logo and Messenger mark, and chat-window files 411, 963, 1489, 961, 992 and 410.
- [Messenger emoticons](https://github.com/bernzrdo/msn-emoticons/tree/4f987790de5e222c8219d9f35ce5a63520b95e80/original) supply the eleven 19 px cells in `faces.webp`.
- [XP icon archive](https://github.com/softwarehistorysociety/XPIcons/tree/3887f20148463a100b2cc6fb053fc620fefd0858/XP) supplies MSN, MSNMessenger, WindowsMediaPlayer10 and AudioCD. The Vista player graphic comes from [WinVista](https://github.com/wieslawsoltes/WinVista/blob/47853a43261a27ec26225f16b8cabd8fe986bce2/public/assets/icons/media.png). Vista Messenger and the music library strip come from [WinVistaIcons](https://github.com/holylance98/WinVistaIcons/tree/c90fb23b6ac0c2f02875a5bc698824bba2436eb1), using Media/LM001 and WMP items 3, 4, 8, 12, 2, 11, 23, 20, 1, 24, 10 and 26. The green Media Center orb uses the flag credited above.
- [User pictures](https://github.com/ryokun6/ryos/tree/42be7b4c6f53be697dbe64901353478b92529f31/public/user-pictures) supply the turntable, penguin, dahlia, guitar, owl, leaf, piano, billiard ball, earth and parrot avatars, in that order. The [MSN nudge](https://github.com/ryokun6/ryos/blob/42be7b4c6f53be697dbe64901353478b92529f31/public/sounds/MSNNudge.mp3) is stored as `nudge.mp3`.
- [Vista desktop backgrounds](https://github.com/bartekl1/windows-ui-assets/tree/21970f48b8f66b4d44742cb30388c1454512d681/Wallpapers/Windows%20Vista/Desktop) supply the gallery and cover backgrounds. The number in `vista-N.webp` and `thumb-N.webp` corresponds to `imgN.jpg`.
- The MySpace icon, fictional profiles, album layouts and eight instrumental MP3s in `public/media/desktop` were created for this site. The tracks are short original synthesized compositions.
