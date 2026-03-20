<template>
<BasicLayout>
  <div class="webSocket-contain">
    <div class="wrapper">
      <div class="abs cover container">
        <div class="abs cover pnl">
          <div class="top pnl-head" style="padding: 20px; color: white">
            <div id="userName">
              当前用户：{{ username }}
              <span
                style="float: right; color: green; font-size: 20px"
                v-if="isOnline"
                >在线</span
              >
              <span style="float: right; color: red; font-size: 20px" v-else
                >离线</span
              >
            </div>
            <div
              id="chatMes"
              v-show="chatMes"
              style="
                text-align: center;
                color: #6fbdf3;
                font-family: 新宋体, serif;
              "
            >
              正在和 客服 聊天
            </div>
          </div>
          <!--聊天区开始-->
          <div class="abs cover pnl-body" id="pnlBody">
            <div
              class="abs cover pnl-left"
              id="initBackground"
              style="background-color: white; width: 100%"
            >
              <div class="abs cover pnl-left" id="chatArea" v-show="isShowChat">
                <div class="abs cover pnl-message scroll" id="show">
                  <div class="pnl-list" v-for="message in historyMessage">
                    <!-- 消息展示区域 -->
                    <!--对方在聊天框的左边-->
                    <div class="msg guest" v-if="message.fromName">
                      <div class="guest-name">{{ message.fromName }}</div>
                      <div class="msg-left">
                        <div class="msg-host headDefault"></div>
                        <div class="msg-ball">{{ message.message }}</div>
                      </div>
                    </div>
                    <!--自己在聊天框的右边-->
                    <div class="msg host" v-else>
                      <div class="hostname">
                        <p>{{ username }}</p>
                      </div>
                      <div class="msg-right">
                        <div class="msg-host photo">
                          <img src="@/img/avatar/Member001.jpg" alt="" />
                        </div>
                        <div class="msg-ball">
                          {{ message.message }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="abs bottom pnl-text">
                  <div class="abs cover pnl-input">
                    <textarea
                      class="scroll"
                      id="context_text"
                      @keyup.enter="submit"
                      wrap="hard"
                      placeholder="在此输入文字信息..."
                      v-model="sendMessage.message"
                    >
                    </textarea>
                    <div class="abs auto-complete-pnl scroll hide">
                      <ul class="auto-complete"></ul>
                    </div>
                  </div>

                  <div
                    class="abs br pnl-btn"
                    id="submit"
                    @click="submit"
                    style="
                      background-color: rgb(32, 196, 202);
                      color: rgb(255, 255, 255);
                    "
                  >
                    发送
                  </div>
                </div>
              </div>

              <!--聊天区 结束-->
              <div class="abs right pnl-right">
                <div class="slider-container hide"></div>
                <div class="pnl-right-content">
                  <div class="pnl-tabs">
                    <div class="tab-btn active" id="hot-tab">客服列表</div>
                  </div>
                  <div class="pnl-hot">
                    <ul class="rel-list unselect">
                      <li class="rel-item" v-for="friend in friendsList">
                        <a @click="showChat(friend)">{{ friend }}</a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</BasicLayout>
</template>

<script>
import BasicLayout from '../../components/Layout/BasicLayout.vue'
import { userApi } from "../../api/user";
export default {
  components:{
    BasicLayout,
  },
  data() {
    return {
      webSocket: null,
      isShowChat: false,
      chatMes: false,
      isOnline: true,
      username: "",
      toName: "admin",
      sendMessage: {
        toName: "",
        message: "",
      },
      oldHistoryMessage: [],
      historyMessage: [],
      friendsList: [],
      systemMessages: [],
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    async init() {
      const userData = await userApi.getCurrentUser();
      this.username = userData.username;

      // 创建 WebSocket 对象
      this.webSocket = new WebSocket(
        `ws://localhost:8090/webSocket/chat/${this.username}`
      );

      this.webSocket.onopen = this.onOpen;
      this.webSocket.onmessage = this.onMessage;
      this.webSocket.onclose = this.onClose;
    },
    onOpen() {
      this.isOnline = true;
    },
    onClose() {
      this.isOnline = false;
    },
    onMessage(event) {
      let dataString = event.data;
      let response = JSON.parse(dataString);
      console.log("服务端推送过来的消息：", response);

      if (response.system) {
        // 系统消息处理保持不变
        let names = response.message;
        this.systemMessages = [];
        this.friendsList = [];
        for (let i = 0; i < names.length; i++) {
          if (names[i] !== this.username) {
            this.friendsList.push(names[i]);
            this.systemMessages.push(names[i]);
          }
        }
      } else {
        if (Array.isArray(response)) {
          // 保存历史消息到oldHistoryMessage
          this.oldHistoryMessage = response;
        } else {
          // 处理单条实时消息
          let chatKey = `${this.toName}`;
          let history = JSON.parse(sessionStorage.getItem(chatKey) || "[]");
          history.push(response);
          sessionStorage.setItem(chatKey, JSON.stringify(history));
          this.historyMessage = history;
        }
      }
    },
    showChat(name) {
      this.toName = name;
      let chatKey = `${this.username}_${this.toName}`;

      // 从oldHistoryMessage中筛选出当前对话的历史记录
      let filteredHistory = this.oldHistoryMessage.filter(
        (msg) =>
          (msg.fromUser === this.username && msg.toUser === this.toName) ||
          (msg.fromUser === this.toName && msg.toUser === this.username)
      );

      // 转换格式为前端需要的格式
      this.historyMessage = filteredHistory.map((msg) => ({
        fromName: msg.fromUser === this.username ? null : msg.fromUser,
        message: msg.content,
        system: false,
      }));

      // 合并sessionStorage中的实时消息
      let sessionHistory = JSON.parse(sessionStorage.getItem(chatKey) || "[]");
      this.historyMessage = [...this.historyMessage, ...sessionHistory];

      this.isShowChat = true;
      this.chatMes = true;
    },
    submit() {
      this.sendMessage.message = this.sendMessage.message.trim();

      if (!this.sendMessage.message) {
        console.log("请输入聊天内容");
        return;
      }

      this.sendMessage.toName = this.toName;
      this.historyMessage.push(JSON.parse(JSON.stringify(this.sendMessage)));
      sessionStorage.setItem(this.toName, JSON.stringify(this.historyMessage));

      this.webSocket.send(JSON.stringify(this.sendMessage));
      this.sendMessage.message = "";
    },
  },
};
</script>

<style scoped>
@import "@/css/chat.css";
@import "@/css/bootstrap.min.css";

.webSocket-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  background-color: #f5f5f5;
  min-height: 100vh;
}
.wrapper {
  display: flex;
  gap: 20px;
  width: 100%;
  height: 100vh;
}

.guest-name {
  margin-left: 1%;
  font-size: 12px;
}

.hostname {
  font-size: 12px;
  margin-bottom: -2%;
  text-align: right;
}
</style>
