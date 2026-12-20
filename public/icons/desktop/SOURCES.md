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
