# Side A

[Open the tool](https://gilmargnj.github.io/rulebench-examples/playlist/) or download [index.html](index.html) and open it offline. Select English, French or Portuguese in the top corner. The initial tracks are fictional.

## Move a listening session to a USB drive

1. Put the tracks you are allowed to use into **one flat folder**. Do not mix folders.
2. Select those files with **Choose audio files**. Numbers sort in natural order, so track 2 goes before track 10. Change the order with the arrows and use × to remove an item from the list. You can sort again at any time. A new selection replaces the whole list.
3. Save `side-a.m3u8` in the same folder as the tracks. If the browser automatically puts it in Downloads, move it next to the audio.
4. Copy the whole folder to the drive. Open the list with a player that supports local M3U8 playlists and your audio formats.

For a pair of sample files the content is simply

```text
#EXTM3U
./1 Café.wav
./2 São Bento.flac
```

The playlist uses UTF-8 filenames and contains no audio. It can reveal those names to anyone you share it with. The browser does not need to upload, decode or tag the files. All processing is local. The tool does not check whether a file actually plays.

## If an item is missing

The selector accepts WAV, FLAC, AAC, M4A, MP3, OGG, OPUS, AIF and AIFF extensions. To avoid ambiguous references it skips duplicate names ignoring case and Unicode composition, leading or trailing spaces, control characters, common bidirectional overrides and the characters `# ? % : / \\ < > | * "`. Rename a copy of the affected track before choosing the files again. The tool never renames or deletes an audio file.

Created with Codex at RuleBench Studio. [Support the free examples](https://github.com/gilmarGNJ/rulebench-examples#rulebench-examples) if they saved you time.
