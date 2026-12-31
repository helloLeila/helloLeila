// 原题与日期取自作者的掘金文章。站内导读按代码的调用顺序组织。
export const frontendNotes = [
  {
    id: "npm",
    series: "npm · 包发布",
    originalTitle: "动手发布一个自己的npm包-过程记录",
    date: "2026-04-20",
    post: "7630301209073631278",
    lead: "平时安装依赖用的是镜像源，第一次发包时，我把登录、核对账号和发布都指向 npm 官方源。",
    sections: [
      [
        "确认 registry",
        "先看 npm config get registry 的返回值。安装依赖时配置过镜像的项目，可以在登录命令里通过 --registry 指定官方源，让这次操作有明确的目标。",
      ],
      [
        "核对发布身份",
        "完成 npm login 和邮箱验证后，用 npm whoami 检查当前账号。检查时指定和登录相同的 registry，避免查到另一个源上的登录状态。",
      ],
      [
        "发布公开包",
        "在包目录核对 package.json 里的名称和版本。原文记录的发布命令用 --access public 声明公开访问，再通过 --registry 指定发布地址。",
      ],
    ],
    links: [["构建产物与依赖图", "#read/webpack"]],
  },
  {
    id: "permissions",
    series: "React · 租户与权限",
    originalTitle: "记录一个之前写的权限管理系统的crud(react版)",
    date: "2025-05-08",
    post: "7501618843066318899",
    lead: "给用户开通一个菜单，需要先找到所属租户和应用，再把菜单授给角色。角色页面和人员权限查询页，分别从授权和核对两个方向查看这组关系。",
    sections: [
      [
        "建立菜单树",
        "菜单节点记录编码、名称、归属租户、应用、地址、排序和显示状态。选择应用时还要核对默认加载路径，进入应用的首页和菜单指向的页面可能不同。",
      ],
      [
        "按角色分配权限",
        "在角色详情里，菜单授权复用菜单树。用户授权把人员分到「已授权」和「未授权」两个页签，可以逐人授权或撤销。按部门分配时，先查询部门，再选择对应的组织。",
      ],
      [
        "从用户反查",
        "人员权限查询先限定租户，列出用户拥有的角色，再展开每个角色下的菜单。遇到菜单缺失，沿着这两层结果就能分别检查人员归属和菜单授权。",
      ],
    ],
    links: [["跨组件共享状态", "#read/store"]],
  },
  {
    id: "browserify",
    series: "webpack · 浏览器兼容",
    originalTitle: "浏览器环境兼容性browserify插件",
    date: "2025-05-06",
    post: "7500238824268087306",
    lead: "前端依赖间接引用了 Node.js 的 crypto、stream 和 vm。构建配置用 resolve.fallback 给这三个模块指定各自的浏览器实现。",
    sections: [
      [
        "从报错中的模块名找映射",
        "原文把 crypto 映射到 crypto-browserify，stream 映射到 stream-browserify，vm 映射到 vm-browserify。每一项都用 require.resolve 取到安装后的模块路径。",
      ],
      [
        "核对配置入口",
        "这段代码把 fallback 放在 configureWebpack.resolve 下。排查配置是否生效时，先看项目实际调用的构建工具，再查最终生成的 webpack 配置里是否有对应键。",
      ],
      [
        "区分解析与运行",
        "构建通过说明打包器已经找到依赖。验证浏览器兼容性时还需要打开触发原始调用的页面，检查业务实际使用的方法和返回值。",
      ],
    ],
    links: [["webpack 构建流程", "#read/webpack"]],
  },
  {
    id: "webpack",
    series: "webpack · 构建流程",
    originalTitle: "webpack构建流程",
    date: "2025-04-03",
    post: "7488609303065083930",
    lead: "从入口文件到输出目录，沿一次构建追踪配置、模块解析、依赖图和最终的 bundle。",
    sections: [
      [
        "入口与依赖",
        "读取配置后，webpack 从入口模块开始，按规则调用 loader 转换文件，再解析模块中的依赖。依次处理这些依赖，形成一张从入口可达的模块图。",
      ],
      [
        "从模块到产物",
        "打包阶段根据模块间的依赖关系组织代码。配置了公共代码提取时，多个入口共用的部分可以单独输出。压缩后的文件最终写到配置指定的目录。",
      ],
    ],
    links: [["模块解析中的浏览器兼容配置", "#read/browserify"]],
  },
  {
    id: "links",
    series: "Vue 3 · 对话组件",
    originalTitle: "vue3-链接自动识别",
    date: "2025-03-24",
    post: "7484960608783482907",
    lead: "一句回复里混有说明文字和括号包裹的网址。我把消息拆成有序片段，逐段判断该渲染为普通文本还是可点击的链接。",
    sections: [
      [
        "在拆分时保留网址",
        "组件挂载后把 dialogData.content 传给 extractUrls。正则把括号内的 HTTP 或 HTTPS 地址放在捕获组里，split 返回的数组因此保留了网址和前后两段文字。",
      ],
      [
        "按原顺序渲染",
        "模板用 v-for 遍历 parts。isUrl 只在整段匹配地址时返回真，链接片段绑定到 a 的 href，其余内容由 span 输出。",
      ],
      [
        "检查输入格式",
        "这版拆分规则依赖成对的圆括号。若消息中只有一个裸网址且前面带说明文字，整句会保留在一个片段里。调试时先检查 parts，再看模板分支。",
      ],
    ],
    links: [["SSE 回复的逐字渲染", "#read/sse"]],
  },
  {
    id: "store",
    series: "React 与 Vue · 状态管理",
    originalTitle: "浅谈前端状态管理库",
    date: "2025-03-13",
    post: "7480839952684285961",
    lead: "当 React 表单和画布共用一份选中状态，画布回调也得读写这份数据。这个场景能看出组件订阅、外部读取和状态更新各自的作用。",
    sections: [
      [
        "组件外的读写",
        "在 Zustand 里，React 组件通过 Hook 订阅需要的字段。图表或画布的事件回调可以用 getState() 读取当前值，用 setState() 回写选中的对象。",
      ],
      [
        "沿一次更新查看 Vuex 和 Pinia",
        "在 Vuex 中，异步请求通常放进 action，拿到结果后提交 mutation 更新状态。在 Pinia 中，同一个业务 store 可以把状态、getter 和异步 action 放在一起。",
      ],
      [
        "确定状态归属",
        "以角色授权为例，当前租户会影响人员列表和菜单树，适合两处共同读取。某次弹窗里临时勾选的行，可以等确认后再写回业务状态。",
      ],
    ],
    links: [["角色授权与菜单树", "#read/permissions"]],
  },
  {
    id: "http",
    series: "Vue 3 · Fetch 请求封装",
    originalTitle: "vite+vue3 httpjs",
    date: "2025-03-12",
    post: "7480748987039039525",
    lead: "沿 APIClient.post 的调用顺序，追踪业务参数怎样进入请求体、相对地址怎样补全，以及请求超时后由谁中止。",
    sections: [
      [
        "组合请求参数",
        "post 把调用方传入的数据写入 serviceParam，与公共参数一起序列化。fetchWrapper 合并默认选项和本次配置，requestInterceptor 为相对地址补上 baseURL。",
      ],
      [
        "响应和超时",
        "请求把 AbortController 的 signal 交给 fetch，并按配置启动定时器。收到响应先清理定时器，再按 response.ok 分流。捕获异常时同样清理定时器，单独识别 AbortError。",
      ],
      [
        "并发时的取消范围",
        "原代码把 controller 放在模块作用域。第二次请求会覆盖这个引用，第一条定时器到期时可能中止后一条请求。并发场景下，可以把控制器放进每次调用的闭包，让定时器只持有本次请求。",
      ],
    ],
    links: [["搜索弹窗的请求参数", "#read/forms"]],
  },
  {
    id: "forms",
    series: "Vue 3 · 动态表单",
    originalTitle: "动态表单生成渲染组件封装(含弹窗)",
    date: "2025-03-12",
    post: "7480748987038679077",
    lead: "同一张表里，文本、日期和下拉框可以直接绑定值，搜索字段还要打开弹窗、筛选分页，再把选中记录的指定列写回原字段。",
    sections: [
      [
        "从字段配置生成控件",
        "遍历 card，根据 type 选择输入框、日期、下拉或搜索控件。初始化时用 field 或 field_id 定位表单值，普通输入框可以带入 defaultValue。",
      ],
      [
        "记住弹窗由哪个字段打开",
        "openSearch(item) 先保存 currentSearchItem，再显示弹窗。param_template 决定查询条件。重新查询时清空上次选中的行，把分页重置到第一页，然后检查必填条件。",
      ],
      [
        "从选中行回填指定列",
        "弹窗确认后发出 selectItem 事件。父组件按 showValue 从记录取值，用 field_id 找到目标输入框。取消时只清空 currentSearchItem，保留表单原值。",
      ],
    ],
    links: [["对话表单中的字段继承", "#project/tongtong"]],
  },
].map((note) => ({ ...note, topic: "前端" }));
