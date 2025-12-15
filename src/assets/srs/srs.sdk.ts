export async function playSrsWebrtc(url, videoEl) {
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
