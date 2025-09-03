class GitaPlayer {
    constructor() {
        /* ------------ 1. WORD LIST ------------ */
        this.words = [
            'दृष्ट्वा',           // 0
            'तु',                // 1
            'पाण्डवानीकं',        // 2
            'व्यूढं',             // 3
            'दुर्योधनस्तदा',       // 4
            'आचार्यमुपसङ्गम्य',    // 5
            'राजा',              // 6
            'वचनमब्रवीत्'         // 7
        ];

        /* ------------ 2. WORD-PAIRS ------------ */
        this.wordPairs = [
            { text: 'दृष्ट्वा तु पाण्डवानीकं',
              wordIndices: [0,1, 2],
              timing: { start: 2.5, end: 7} },   // fill timings
            { text: 'व्यूढं दुर्योधनस्तदा',
              wordIndices: [3, 4],
              timing: { start: 7, end: 10 } },
            { text: 'आचार्यमुपसङ्गम्य',
              wordIndices: [5],
              timing: { start: 11.5, end:15 } },
            { text: 'राजा वचनमब्रवीत्',
              wordIndices: [6, 7],
              timing: { start: 15, end: 18 } }
        ];

        /* ------------ 3. INDIVIDUAL TI0MINGS ---- */
        this.wordTimings = [
            { start: 0.0, end: 0.0 }, // दृष्ट्वा
            { start: 0.0, end: 0.0 }, // तु
            { start: 0.0, end: 0.0 }, // पाण्डवानीकं
            { start: 0.0, end: 0.0 }, // व्यूढं
            { start: 0.0, end: 0.0 }, // दुर्योधनस्तदा
            { start: 0.0, end: 0.0 }, // आचार्यमुपसङ्गम्य
            { start: 0.0, end: 0.0 }, // राजा
            { start: 0.0, end: 0.0 }  // वचनमब्रवीत्
        ];

        /* ------------ 4. AUDIO FILE ------------ */
        /*  >>>>  This is the ONLY line you asked to change  <<<<  */
        this.audio = new Audio('./1-2.mp3');   // ← new audio file
        this.audio.preload = 'auto';

        /* ------------ 5. STATE  ---------------- */
        this.currentPairIndex = 0;
        this.currentWordIndex = 0;
        this.currentRepeat     = 0;
        this.totalRepeats      = 3;
        this.pauseDuration     = 3000;
        this.playbackSpeed     = 1;
        this.isPlaying         = false;
        this.playMode          = 'full';

        /* ------------ 6. INIT ------------------ */
        this.initializeElements();
        this.attachEventListeners();
        this.setupAudio();
    }

    /* -------------  DOM REFERENCES ------------ */
    initializeElements() {
        this.playFullBtn   = document.getElementById('playFullBtn');
        this.playWordBtn   = document.getElementById('playWordBtn');
        this.stopBtn       = document.getElementById('stopBtn');
        this.repeatSelect  = document.getElementById('repeatSelect');
        this.pauseSlider   = document.getElementById('pauseSlider');
        this.pauseValue    = document.getElementById('pauseValue');
        this.speedSelect   = document.getElementById('speedSelect');
        this.progressSection = document.getElementById('progressSection');
        this.statusSection   = document.getElementById('statusSection');
        this.currentWordEl   = document.getElementById('currentWord');
        this.repeatInfo      = document.getElementById('repeatInfo');
        this.progressBar     = document.getElementById('progressBar');
        this.statusText      = document.getElementById('statusText');
        this.wordElements    = document.querySelectorAll('.word');
    }

    /* -------------  EVENT LISTENERS ----------- */
    attachEventListeners() {
        this.playFullBtn .addEventListener('click', () => this.startPlayback('full'));
        this.playWordBtn .addEventListener('click', () => this.startPlayback('pairs'));
        this.stopBtn     .addEventListener('click', () => this.stopPlayback());

        this.pauseSlider .addEventListener('input', e=>{
            this.pauseDuration = parseFloat(e.target.value)*1000;
            this.pauseValue.textContent = `${e.target.value}s`;
        });
        this.repeatSelect.addEventListener('change',e=>{
            this.totalRepeats = parseInt(e.target.value);
        });
        this.speedSelect .addEventListener('change',e=>{
            this.playbackSpeed = parseFloat(e.target.value);
            this.audio.playbackRate = this.playbackSpeed;
        });

        this.wordElements.forEach((el,idx)=>{
            el.addEventListener('click',()=>this.playIndividualWord(idx));
        });
    }

    /* -------------  AUDIO SETUP --------------- */
    setupAudio() {
        this.audio.addEventListener('loadeddata', () =>{
            this.updateStatus('Audio ready!');
            setTimeout(()=>this.hideProgressAndStatus(),2000);
        });
        this.audio.addEventListener('error', ()=>{
            this.updateStatus('Audio loading error');
        });
        this.audio.playbackRate = this.playbackSpeed;
    }

    /* -------------  PLAYBACK  ----------------- */
    async startPlayback(mode){
        if(this.isPlaying) return;
        this.playMode = mode;
        this.isPlaying = true;
        this.currentRepeat   = 0;
        this.currentPairIndex= 0;
        this.currentWordIndex= 0;
        this.updateUI(true);

        try{
            if(mode==='full')   await this.playFullShlok();
            else                await this.playWordPairs();
        }catch(err){
            console.error(err);
            this.updateStatus('Playback error occurred');
        }
        this.stopPlayback();
    }

    async playFullShlok(){
        for(let r=0;r<this.totalRepeats&&this.isPlaying;r++){
            this.currentRepeat=r+1;
            this.updateRepeatInfo();
            this.updateStatus(`Playing full shloka - ${this.currentRepeat}/${this.totalRepeats}`);
            this.audio.currentTime = 0;
            await this.playAudio();
            this.updateProgress();
            if(r<this.totalRepeats-1 && this.isPlaying){
                this.updateStatus('Waiting for next repetition...');
                await this.sleep(2000);
            }
        }
    }

    async playWordPairs(){
        for(let r=0;r<this.totalRepeats&&this.isPlaying;r++){
            this.currentRepeat=r+1;
            this.updateRepeatInfo();
            for(let i=0;i<this.wordPairs.length&&this.isPlaying;i++){
                this.currentPairIndex=i;
                const pair=this.wordPairs[i];
                this.highlightWordPair(pair.wordIndices);
                this.updateStatus(`Playing: ${pair.text}`);
                await this.playWordPairSegment(pair.timing);
                pair.wordIndices.forEach(idx=>{
                    if(idx<this.wordElements.length)
                        this.wordElements[idx].classList.add('played');
                });
                if(!(r===this.totalRepeats-1 && i===this.wordPairs.length-1)&&this.isPlaying){
                    this.updateStatus(`Pause - Repeat: ${pair.text}`);
                    await this.sleep(this.pauseDuration);
                }
                this.updateProgressPairs();
            }
            if(r<this.totalRepeats-1&&this.isPlaying){
                this.updateStatus('One cycle complete. Starting next repetition...');
                this.clearWordHighlights();
                await this.sleep(2000);
            }
        }
    }

    /* ---------- helpers for pair/word segments ---- */
    playWordPairSegment(t){ return this.segmentPlay(t.start,t.end); }
    playWordSegment(idx){
        if(idx>=this.wordTimings.length) return Promise.resolve();
        const t=this.wordTimings[idx];
        return this.segmentPlay(t.start,t.end);
    }
    segmentPlay(start,end){
        this.audio.currentTime=start;
        return new Promise(resolve=>{
            const check=()=>{
                if(this.audio.currentTime>=end||!this.isPlaying){
                    this.audio.pause();
                    resolve();
                }else requestAnimationFrame(check);
            };
            this.audio.play().then(check).catch(()=>resolve());
        });
    }

    async playIndividualWord(idx){
        if(this.isPlaying) return;
        if(idx>=this.words.length) return;
        this.highlightWord(idx);
        this.updateStatus(`Playing: ${this.words[idx]}`);
        await this.playWordSegment(idx);
        setTimeout(()=>{
            this.clearWordHighlights();
            this.updateStatus('Ready...');
        },500);
    }

    playAudio(){ return new Promise(res=>{
        this.audio.onended=res;
        this.audio.play().catch(()=>res());
    });}

    /* -------------  UI / STATUS  --------------- */
    stopPlayback(){
        this.isPlaying=false;
        this.audio.pause();
        this.audio.currentTime=0;
        this.updateUI(false);
        this.clearWordHighlights();
        this.updateStatus('Stopped');
        setTimeout(()=>this.hideProgressAndStatus(),2000);
    }
    updateUI(playing){
        this.playFullBtn.disabled = playing;
        this.playWordBtn.disabled = playing;
        this.stopBtn.disabled     = !playing;
        if(playing){
            this.progressSection.style.display='block';
            this.statusSection.style.display='block';
        }
    }
    hideProgressAndStatus(){
        this.progressSection.style.display='none';
        this.statusSection.style.display='none';
    }
    highlightWordPair(idxs){
        this.clearWordHighlights();
        idxs.forEach(i=>{
            if(i<this.wordElements.length)
                this.wordElements[i].classList.add('playing');
        });
        this.currentWordEl.textContent='Word: '+idxs.map(i=>this.words[i]).join(' ');
    }
    highlightWord(i){
        this.clearWordHighlights();
        if(i<this.wordElements.length)
            this.wordElements[i].classList.add('playing');
    }
    clearWordHighlights(){ this.wordElements.forEach(el=>el.classList.remove('playing','played')); }
    updateRepeatInfo(){ this.repeatInfo.textContent=`Repeat: ${this.currentRepeat}/${this.totalRepeats}`; }
    updateProgress(){
        const pct = (this.currentRepeat/this.totalRepeats)*100;
        this.progressBar.style.width=`${pct}%`;
    }
    updateProgressPairs(){
        const total=this.totalRepeats*this.wordPairs.length;
        const current=(this.currentRepeat-1)*this.wordPairs.length+this.currentPairIndex+1;
        this.progressBar.style.width=`${(current/total)*100}%`;
    }
    updateStatus(t){ this.statusText.textContent=t; this.statusSection.style.display='block'; }
    sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
}

document.addEventListener('DOMContentLoaded',()=>new GitaPlayer());
