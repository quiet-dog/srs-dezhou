<script setup lang="ts">
import { onMounted, ref } from "vue";
import type Jessibuca from "./types/jessibuca";
import { api as viewerApi } from 'v-viewer';
import { playSrsWebrtc } from "./assets/srs/srs.sdk";

const videoRef = ref<HTMLElement>();
let player: Jessibuca | null = null;
const shotImgs = ref<Blob[] | null>(null);
const shotImgsUrls = ref<string[] | null>(null);

function screenshot() {
  // const fileBlob = jessibuca.screenshot("test",'blob')
  const fileBlob = player?.screenshot("test", 'blob')
  if (shotImgs.value == null) {
    shotImgs.value = [];
  }
  if (shotImgsUrls.value == null) {
    shotImgsUrls.value = [];
  }
  shotImgs.value?.push(fileBlob);
  shotImgsUrls.value?.push(getBlobUrl(fileBlob));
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

onMounted(() => {

  // @ts-ignore
  // player = new Jessibuca({
  //   container: videoRef.value!,
  //   debug: true,
  //   decoder: "/decoder.js",
  //   // useMSE: true,
  //   // useWCS: true,
  //   isFullSize: true,
  //   isResize: true,
  //   operateBtns: {
  //     fullscreen: true,
  //     screenshot: true,
  //     play: true,
  //     audio: true,
  //     record: true
  //   }
  // });
  // videoRef.value!.srcObject = srs.stream;
  // console.log("videoRef.value", (videoRef.value as HTMLVideoElement).srcObject);
  // srs.play("http://localhost:1985/rtc/v1/whep/?app=live&stream=mystream").then(session => {
  // })
  //   .catch(err => console.error(err));
  playSrsWebrtc("http://localhost:1985/rtc/v1/whep/?app=live&stream=mystream", videoRef.value!);


  // player.on("load", function () {
  //   console.log("on load");
  // });

  // player.on("log", function (msg: any) {
  //   console.log("on log", msg);
  // });
  // player.on("record", function (msg: any) {
  //   console.log("on record:", msg);
  // });



  // player.play("http://localhost:1985/rtc/v1/whep/?app=live&stream=mystream");
  // player.play("http://127.0.0.1:8080/live/mystream.flv");
  // player.play("webrtc://localhost:1985/rtc/v1/play/live/mystream");
});
</script>

<template>
  <VLayout>
    <VMain width="60%">
      <VContainer>
        <div class="video-container">
          <!-- <div id="player" ref="videoRef"></div> -->
          <video id="rtc_media_player" ref="videoRef" autoplay playsinline muted></video>
        </div>
        <div>
          <VBtn class="text-none ms-4 text-white" color="blue-darken-4" rounded="0" variant="flat" @click="screenshot">
            截屏</VBtn>
          <VBtn class="text-none ms-4 text-white" color="blue-darken-4" rounded="0" variant="flat">录制</VBtn>
          <VBtn class="text-none ms-4 text-white" color="blue-darken-4" rounded="0" variant="flat">暂停</VBtn>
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

<style scoped>
#player {
  width: 100%;
  height: 100%;
}

.video-container {
  width: 1280px;
  height: 720px;
}
</style>
