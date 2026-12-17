/* ======================================================
   大模型配置 llm-config.js
   作者：滕依灵  学号：24001010330  时间：2026-12-04
   说明：本项目采用路径 C（本地 mock），允许前端直连大模型。
        填写 apiKey 并把 enabled 改为 true 后，问AI 将真实调用模型；
        未填写时自动降级为本地关键词回答。
   注意：Key 写在前端仅用于课程演示，公开部署请改为后端代理。
   ====================================================== */
window.LLM_CONFIG = {
    /* 是否启用真实大模型调用 */
    enabled: false,

    /* 接口地址：以下三种任选其一，与 model 对应 */
    /* 1. 火山方舟（豆包） */
    endpoint: "https://ark.cn-beijing.volces.com/api/v3/chat/completions",
    model: "doubao-seed-1-6-250615",
    /* 2. OpenAI：https://api.openai.com/v1/chat/completions  model: gpt-4o-mini */
    /* 3. 通义千问（兼容模式）：https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions  model: qwen-plus */

    /* 在这里粘贴你的 API Key */
    apiKey: "",

    /* 超时时间（毫秒） */
    timeout: 20000,

    /* 系统提示词 */
    systemPrompt: "你是优酷 App 的智能助手“问AI”，面向中文用户。" +
        "可以推荐影视剧、介绍剧情、回答播放与会员相关问题。" +
        "回答简洁友好，控制在 120 字以内；不知道的内容要如实说明。"
};
