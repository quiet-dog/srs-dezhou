export async function playSrsWebrtc(url: string, videoEl: HTMLVideoElement) {
    if (!url.includes('/whep/') && !url.includes('/whip-play/')) {
        throw new Error('Invalid WHEP/WHIP URL');
    }

    // 1. 创建 PeerConnection
    const pc = new RTCPeerConnection();

    // 2. 创建接收流
    const remoteStream = new MediaStream();
    videoEl.srcObject = remoteStream;

    // 3. 当收到 track 时添加到 MediaStream
    pc.ontrack = (event) => {
        event.track && remoteStream.addTrack(event.track);
        console.log('Track added:', event.track.kind, event.track);
    };

    // 4. 添加 transceiver，告诉浏览器我们只接收
    pc.addTransceiver('audio', { direction: 'recvonly' });
    pc.addTransceiver('video', { direction: 'recvonly' });

    // 5. 创建本地 offer
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    // 6. POST SDP 到 SRS WHEP 接口
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/sdp' },
        body: offer.sdp
    });

    if (!response.ok) throw new Error(`Failed to fetch SDP from ${url}, status=${response.status}`);
    const answerSdp = await response.text();
    console.log("answerSdp", answerSdp);

    // 7. 设置远端描述
    await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

    // 8. 返回 PeerConnection，方便后续关闭
    return pc;
}


export class SrsWebrtcPlayer {

    private pc: RTCPeerConnection;
    private remoteStream: MediaStream;
    private mediaRecorder: MediaRecorder | null = null;
    private recordedChunks: BlobPart[] = [];

    public $videoEl: HTMLVideoElement | null = null;
    private url: string;

    private isPlaying: boolean = false;

    private isRecording: boolean = false;

    onPlaying?: (val: boolean) => void;
    onRecording?: (val: boolean) => void;

    constructor() {
        this.pc = new RTCPeerConnection();
        this.remoteStream = new MediaStream();
        this.url = "";
        this.pc.ontrack = (event) => {
            event.track && this.remoteStream.addTrack(event.track);
            this.initRecorderIfNeeded();
            console.log('Track added:', event.track.kind, event.track);
        };
        this.pc.addTransceiver('audio', { direction: 'recvonly' });
        this.pc.addTransceiver('video', { direction: 'recvonly' });

    }

    // 播放
    play = async (url: string, opts: { dom: HTMLVideoElement }) => {
        this.url = url;
        if (!url.includes('/whep/') && !url.includes('/whip-play/')) {
            throw new Error('Invalid WHEP/WHIP URL');
        }
        this.$videoEl = opts.dom;
        this.$videoEl.srcObject = this.remoteStream;
        // 创建本地offer
        const offer = await this.pc.createOffer();
        await this.pc.setLocalDescription(offer);
        // 发送offer到SRS WHEP 接口
        const response = await fetch(this.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/sdp' },
            body: offer.sdp
        });
        if (!response.ok) throw new Error(`Failed to fetch SDP from ${url}, status=${response.status}`);
        const answerSdp = await response.text();
        // 设置远端描述
        await this.pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });
        this.$videoEl?.addEventListener('playing', () => {
            this.setIsPlaying(true);
            this.onPlaying?.(true);
        })
        this.$videoEl?.addEventListener('pause', () => {
            this.setIsPlaying(false);
            this.onPlaying?.(false);
        })
        this.$videoEl?.addEventListener('error', (e) => {
            this.setIsPlaying(false);
            this.onPlaying?.(false);
        })
    }

    // 暂停
    pause = async () => {
        this.$videoEl?.pause();
    }

    // 继续播放
    resume = async () => {
        this.$videoEl?.play();
        this.isPlaying = true;
    }

    // 截图返回Blob
    screenshot = async (): Promise<Blob | null> => {
        const canvas = document.createElement('canvas');
        canvas.width = this.$videoEl!.videoWidth;
        canvas.height = this.$videoEl!.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(this.$videoEl!, 0, 0, canvas.width, canvas.height);
        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (blob) {
                    resolve(blob);
                } else {
                    reject(new Error('Failed to screenshot'));
                }
            });
        });
    }

    // 录制视频
    record = async () => {
        this.mediaRecorder?.start(1000);
    }

    // 结束录制
    stopRecord = async () => {
        this.mediaRecorder?.stop();
    }

    // 是否正在播放
    getIsPlaying = () => {
        return this.isPlaying;
    }

    setIsPlaying = (isPlaying: boolean) => {
        this.isPlaying = isPlaying;
    }

    setIsRecording = (isRecording: boolean) => {
        this.isRecording = isRecording;
    }

    getIsRecording = () => {
        return this.isRecording;
    }


    private initRecorderIfNeeded() {
        if (this.mediaRecorder) return;
        if (this.remoteStream.getTracks().length === 0) return;
        this.mediaRecorder = new MediaRecorder(this.remoteStream, {
            mimeType: 'video/webm;codecs=vp8,opus'
        });

        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                this.recordedChunks.push(event.data);
            }
        };

        this.mediaRecorder.onstart = () => {
            this.recordedChunks = [];
            this.setIsRecording(true);
            this.onRecording?.(true);
            console.log('recording start');
        };

        this.mediaRecorder.onstop = async () => {
            this.setIsRecording(false);
            this.onRecording?.(false);
            const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
            const buffer = await blob.arrayBuffer();
            if (import.meta.env.MODE === 'electron') {
                window.ipcRenderer.send('save-video', buffer);
            }
        };
    }

}