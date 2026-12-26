import { LightningElement } from 'lwc';

import createMusic from
    '@salesforce/apex/MusicPlayerController.createMusic';

import updateMusicFile from
    '@salesforce/apex/MusicPlayerController.updateMusicFile';

import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class SfMusicUploader extends LightningElement {

    songName = '';
    artist = '';
    album = '';
    genre = '';
    musicId;

    acceptedFormats = ['.mp3'];

    genreOptions = [
        { label: 'Melody', value: 'Melody' },
        { label: 'Pop', value: 'Pop' },
        { label: 'Rock', value: 'Rock' },
        { label: 'Hip Hop', value: 'Hip Hop' },
        { label: 'Jazz', value: 'Jazz' },
        { label: 'Classical', value: 'Classical' },
        { label: 'Romantic', value: 'Romantic' },
        { label: 'Devotional', value: 'Devotional' },
        { label: 'Folk', value: 'Folk' },
        { label: 'Electronic', value: 'Electronic' },
        { label: 'Dance', value: 'Dance' },
        { label: 'Instrumental', value: 'Instrumental' },
        { label: 'Indie', value: 'Indie' },
        { label: 'Other', value: 'Other' }
    ];

    handleSongName(event) {
        this.songName = event.target.value;
    }

    handleArtist(event) {
        this.artist = event.target.value;
    }

    handleAlbum(event) {
        this.album = event.target.value;
    }

    handleGenre(event) {
        this.genre = event.detail.value;
    }

    async createSong() {
        if (!this.songName) {
            this.showToast('Error', 'Enter song name', 'error');
            return;
        }

        try {
            this.musicId = await createMusic({
                songName: this.songName,
                artist: this.artist,
                album: this.album,
                genre: this.genre
            });

            this.showToast(
                'Success',
                'Song record created. Upload your MP3.',
                'success'
            );

        } catch (error) {
            this.showToast(
                'Error',
                error.body?.message || 'Unable to create song',
                'error'
            );
        }
    }

    async handleUploadFinished(event) {
        const documentId = event.detail.files[0].documentId;

        try {
            await updateMusicFile({
                musicId: this.musicId,
                documentId: documentId
            });

            this.showToast(
                'Success',
                'Music uploaded successfully!',
                'success'
            );

        } catch (error) {
            this.showToast(
                'Error',
                error.body?.message || 'Unable to save file reference',
                'error'
            );
        }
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
