<template>
    <VLayout @keyup.space="onSpace" tabindex="0">
        <VMain width="60%">
            <VContainer>
                <div class="video-container">
                    <video id="player" ref="videoRef" autoplay playsinline muted></video>
                </div>
                <div>
                    <VBtn class="text-none ms-4 text-white" color="blue-darken-4" rounded="0" variant="flat"
                        @click="screenshot">
                        截屏</VBtn>
                    <VBtn @click="handleRecord" class="text-none ms-4 text-white" color="blue-darken-4" rounded="0"
                        variant="flat">{{ videoInfo.isRecording ? '停止录制' : '录制' }}</VBtn>
                    <VBtn @click="handlePause" class="text-none ms-4 text-white" color="blue-darken-4" rounded="0"
                        variant="flat">{{ videoInfo.isPlaying ? '暂停' : '继续播放' }}</VBtn>
                </div>
            </VContainer>
        </VMain>
        <VMain>
            <VContainer>
                <!-- 12个图片,每行2个 -->
                <VRow dense>
                    <VCol v-for="(img, index) in shotImgs" :key="index" cols="12" md="6">
                        <div class="bg-gray-200 rounded-md p-2">
                            <VImg @click="openViewer(index)" :src="getBlobUrl(img)" alt="截屏" />
                        </div>
                    </VCol>
                </VRow>
            </VContainer>
        </VMain>
    </VLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api as viewerApi } from 'v-viewer';
import { SrsWebrtcPlayer } from "@/assets/srs/srs.sdk";
const videoRef = ref<HTMLVideoElement | null>(null);
let player: SrsWebrtcPlayer | null = new SrsWebrtcPlayer();
const shotImgs = ref<Blob[] | null>(null);
const shotImgsUrls = ref<string[] | null>(null);
const videoInfo = ref({
    isPlaying: false,
    isRecording: false,
})
player.onPlaying = (val: boolean) => {
    videoInfo.value.isPlaying = val;
}
player.onRecording = (val: boolean) => {
    videoInfo.value.isRecording = val;
}

function screenshot() {
    player?.screenshot().then((blob) => {
        if (blob) {
            if (shotImgs.value == null) {
                shotImgs.value = [];
            }
            if (shotImgsUrls.value == null) {
                shotImgsUrls.value = [];
            }
            shotImgs.value?.push(blob);
            shotImgsUrls.value?.push(getBlobUrl(blob));
        }
    });
}

function getBlobUrl(blob: Blob) {
    return URL.createObjectURL(blob);
}

function openViewer(index: number) {
    viewerApi({
        images: shotImgsUrls.value!,
        options: {
            toolbar: {
                zoomIn: true,
                zoomOut: true,
                rotateLeft: true,
                rotateRight: true,
                flipHorizontal: true,
                flipVertical: true,
                download: true
            },
            initialViewIndex: index
        },
    })
}

function onSpace() {
    screenshot()
}

function handlePause() {
    if (player?.getIsPlaying()) {
        player?.pause()
    } else {
        player?.resume();
    }
}

function handleRecord() {
    if (player?.getIsRecording()) {
        player?.stopRecord()
    } else {
        player?.record()
    }
}

onMounted(() => {
    player.play("http://localhost:1985/rtc/v1/whep/?app=live&stream=mystream", { dom: videoRef.value! });
});
</script>

<style scoped>
#player {
    width: 100%;
    height: 100%;
}

.video-container {
    width: 1280px;
    height: 720px;
}

.no-focus-outline:focus {
    outline: none;
    box-shadow: none;
}
</style>