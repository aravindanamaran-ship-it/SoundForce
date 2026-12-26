import { LightningElement } from 'lwc';
import getSongsForPlayer
    from '@salesforce/apex/MusicPlayerControllers.getSongsForPlayer';

import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class SfMusicPlayer extends LightningElement {

    songs = [];
    currentIndex = -1;
    isPlaying = false;
    isLoading = false;
    playWhenReady = false;

    connectedCallback() {
        this.loadSongs();
    }
 
    async loadSongs() {

        this.isLoading = true;

        try {
            const result = await getSongsForPlayer();

            this.songs = result;

            if (this.songs.length > 0 && this.currentIndex === -1) {
                this.currentIndex = 0;
            }

            if (this.currentIndex >= this.songs.length) {
                this.currentIndex = this.songs.length - 1;
            }

        } catch (error) {

            this.showToast(
                'Error',
                error.body?.message || 'Unable to load songs',
                'error'
            );

        } finally {
            this.isLoading = false;
        }
    }

    get currentSong() {
        return this.currentIndex >= 0
            ? this.songs[this.currentIndex]
            : null;
    }

    get currentSongUrl() {

        if (!this.currentSong) {
            return '';
        }

        return `/sfc/servlet.shepherd/version/download/${this.currentSong.contentVersionId}`;
    }

    get songsWithState() {

        return this.songs.map((song, index) => ({
            ...song,
            isCurrent: index === this.currentIndex,
            rowClass: index === this.currentIndex
                ? 'song-row active-song'
                : 'song-row'
        }));
    }

    get playIcon() {
        return this.isPlaying
            ? 'utility:pause'
            : 'utility:play';
    }

    handleSongSelect(event) {

        const selectedId = event.currentTarget.dataset.id;

        const index = this.songs.findIndex(
            song => song.musicId === selectedId
        );

        if (index !== -1) {
            this.playSong(index);
        }
    }

    playSong(index) {

        if (index < 0 || index >= this.songs.length) {
            return;
        }

        this.currentIndex = index;
        this.isPlaying = false; 
        this.playWhenReady = true;
    }

    renderedCallback() {

        if (!this.playWhenReady) {
            return;
        }

        const audio = this.template.querySelector('audio');

        if (audio) {

            this.playWhenReady = false;

            audio.play().catch(error => {

                this.isPlaying = false;

                this.showToast(
                    'Playback issue',
                    'Unable to play this file. Check file access and MP3 format.',
                    'warning'
                );

            });
        }
    }

    togglePlayback() {

        const audio = this.template.querySelector('audio');

        if (!audio) {
            return;
        }

        if (audio.paused) {
            audio.play().catch(() => {
                this.showToast(
                    'Playback issue',
                    'Unable to start audio playback.',
                    'error'
                );
            });
        } else {
            audio.pause();
        }
    }

    handleAudioPlay() {
        this.isPlaying = true;
    }

    handleAudioPause() {
        this.isPlaying = false;
    }

    handleNext() {

        if (this.songs.length === 0) {
            return;
        }

        const nextIndex =
            (this.currentIndex + 1) % this.songs.length;

        this.playSong(nextIndex);
    }

    handlePrevious() {

        if (this.songs.length === 0) {
            return;
        }

        const previousIndex =
            this.currentIndex <= 0
                ? this.songs.length - 1
                : this.currentIndex - 1;

        this.playSong(previousIndex);
    }

    handleSongEnded() {
        this.handleNext();
    }

    showToast(title, message, variant) {

        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            })
        );
    }
}
