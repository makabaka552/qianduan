<template>
  <div id="container" class="map-detail"></div>
</template>

<script>
import AMapLoader from "@amap/amap-jsapi-loader";
window._AMapSecurityConfig = {
  securityJsCode: "9edb6b139391f57ebd4ddc05376b37d9",
};

export default {
    props: {
    address: {
      type: String,
      required: true // 设置为必传
    }
  },
  data() {
    return {
      map: null,
      vehicleMarker: null,
      dynamicPolyline: null,
      currentPathIndex: 0,
      pathInterval: null,
    };
  },
  methods: {
    initMap() {
      AMapLoader.load({
        key: "c432f9fa3888c3d6b630dac4ca9775be",
        version: "2.0",
        plugins: ["AMap.Driving", "AMap.MarkerClusterer", "AMap.Polyline", "AMap.Geocoder"],
      })
        .then((AMap) => {
          this.map = new AMap.Map("container", {
            viewMode: "3D",
            zoom: 5,
            center: [105.6027725, 37.076636],
          });

          this.addVehicleMarker(AMap);

          const driving = new AMap.Driving({
            map: this.map,
            policy: AMap.DrivingPolicy.LEAST_TIME,
            showTraffic: true,
          });

          driving.search(
            [
              { keyword: "宁德新能源科技工业园", city: "宁德", citylimit: true },
              { keyword: this.address, city: "" },
            ],
            (status, result) => {
              if (
                status === "complete" &&
                result.routes &&
                result.routes[0] &&
                result.routes[0].path
              ) {
                this.addDeliveryMarkers(AMap, result.routes[0].steps);
                this.setupTrackPlayback(result.routes[0].path);
              } else {
                console.error("路线规划失败或路径数据无效:", result);
              }
            }
          );
        })
        .catch((e) => {
          console.error("地图加载失败:", e);
        });
    },

addVehicleMarker(AMap) {
  // 先创建地理编码实例
  const geocoder = new AMap.Geocoder({
    city: "宁德",
    citylimit: true
  });

  // 获取宁德新能源科技工业园坐标
  geocoder.getLocation("宁德新能源科技工业园", (status, result) => {
    if (status === 'complete' && result.geocodes.length > 0) {
      const location = result.geocodes[0].location;
      this.vehicleMarker = new AMap.Marker({
        position: [location.lng, location.lat], // 使用实际坐标
        content: '<div class="vehicle-marker">🚚</div>',
        offset: new AMap.Pixel(-13, -30),
        map: this.map,
      });
    } else {
      // 后备方案：使用宁德市默认坐标
      console.warn('未能获取精确坐标，使用默认位置');
      this.vehicleMarker = new AMap.Marker({
        position: [119.542082, 26.656684], // 宁德市大致中心坐标
        content: '<div class="vehicle-marker">🚚</div>',
        offset: new AMap.Pixel(-13, -30),
        map: this.map,
      });
    }
  });
},

    addDeliveryMarkers(AMap, steps) {
      const markers = steps.map((step) => {
        return new AMap.Marker({
          position: step.start_location,
          content: `<div class="delivery-marker">${step.instruction}</div>`,
          map: this.map,
        });
      });
    },

    setupTrackPlayback(path) {
      // 清除之前的路径和定时器
      if (this.dynamicPolyline) {
        this.map.remove(this.dynamicPolyline);
      }
      if (this.pathInterval) {
        clearInterval(this.pathInterval);
      }

      // 初始化动态路径
      this.dynamicPolyline = new AMap.Polyline({
        path: [],
        strokeColor: "#3366FF",
        strokeWeight: 5,
        map: this.map,
      });

      this.currentPathIndex = 0;

      // 车辆移动动画
      this.vehicleMarker.moveAlong(path, {
        duration: 500,
        autoRotation: true,
      });

      // 动态绘制路径
      this.pathInterval = setInterval(() => {
        if (this.currentPathIndex < path.length) {
          this.dynamicPolyline.setPath([
            ...this.dynamicPolyline.getPath(),
            path[this.currentPathIndex],
          ]);
          this.currentPathIndex++;
        } else {
          clearInterval(this.pathInterval);
        }
      }, 100);
    },
  },
  mounted() {
    this.initMap();
  },
  beforeDestroy() {
    if (this.pathInterval) {
      clearInterval(this.pathInterval);
    }
    if (this.dynamicPolyline) {
      this.map.remove(this.dynamicPolyline);
    }
  },
};
</script>

<style>
.map-detail {
  width: 100%;
  height: 600px;
}

.delivery-marker {
  background: #fff;
  padding: 5px;
  border-radius: 4px;
  border: 1px solid #ddd;
  font-size: 12px;
}

.vehicle-marker {
  font-size: 24px;
  text-shadow: 0 0 3px #fff;
}
</style>