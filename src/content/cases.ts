import type { Case } from './types.ts'

const AWAJI_AGENT_REPO =
  'https://github.com/Awaji-Empire-Technical-Department/Awaji-Empire-Agent'

export const cases: Case[] = [
  {
    kind: 'timeline',
    id: 'awaji-agent',
    number: '01',
    role: 'プロジェクトリード / インフラ設計・運用',
    title: 'Awaji-Empire-Agent（700人規模コミュニティ基盤）',
    background:
      'ゆっくり実況者の社畜天狗さんの Discord コミュニティ「淡路帝国」が、わたしの活動の始まりです。その基盤を運用する中で、イベント直前に、外部ドメイン事業者の重大インシデントの兆候を察知しました。',
    decision:
      'チームと「イベントの安全な完遂」という目的を再共有し、合意を取ったうえで Cloudflare Registrar への移管を即断しました。',
    reflection:
      '最初は独力で抱え込もうとしました。目的の共有を先にすべきでした。',
    result:
      'ダウンタイムを最小に抑えて完遂し、仲間から「任せてよかった、ありがとう」と言ってもらえました。',
    links: [
      { label: 'GitHub リポジトリ', href: AWAJI_AGENT_REPO },
      // 設計意図が伝わるコミット（ユーザー選定）
      {
        label: 'ADR-030: レジストラの Cloudflare 移管',
        href: `${AWAJI_AGENT_REPO}/commit/e94bb1e`,
      },
      {
        label: '格納型XSS修正・署名鍵の必須化',
        href: `${AWAJI_AGENT_REPO}/commit/b6a966d`,
      },
      {
        label: 'Docker Compose で開発環境を再現',
        href: `${AWAJI_AGENT_REPO}/commit/df9fff7`,
      },
      {
        label: '社畜天狗さんの YouTube チャンネル',
        href: 'https://www.youtube.com/@Shachiku_Tengu',
      },
    ],
    // どちらも途中。終わっていないことを終わったと書かない（Issue #7）
    ongoing: [
      {
        id: 'monitoring',
        title: '監視の設計（Zabbix と OpenTelemetry）',
        body: 'Zabbix は「判断して知らせる」、OpenTelemetry は「集めて運ぶ」と役割を分け、置き換えずに併用すると決めました。設計の中心は、INC-001（テスト環境を Ubuntu 26.04 に上げたあと venv が壊れ、502 になった障害）で崩れた「前提」を見ることです。venv の python3 を実行できるか、必要なモジュールを import できるか、systemd の自動再起動の回数などを、自作の監視項目として設計しました。どちらもまだ途中です。Zabbix は実機への導入を進めていますが、エージェントの TLS（PSK）のエラーと、Discord に通知が届かない問題が残っています。OpenTelemetry は、webapp から database_bridge へのリクエストを1本のトレースにつなぐ計装までマージしました。送り先の Collector はまだ立てていません。',
        links: [
          {
            label: 'ADR-035: Zabbix と OpenTelemetry の役割分担',
            href: `${AWAJI_AGENT_REPO}/blob/master/docs/adr/031-040/035-opentelemetry-introduction.md`,
          },
          {
            label: 'ADR-034: 「前提の崩れ」を見る Zabbix の設計',
            href: `${AWAJI_AGENT_REPO}/blob/master/docs/adr/031-040/034-zabbix-monitoring-introduction.md`,
          },
          {
            label: 'ADR-036: webapp と database_bridge のトレース計装',
            href: `${AWAJI_AGENT_REPO}/blob/master/docs/adr/031-040/036-opentelemetry-app-tracing.md`,
          },
          {
            label: 'INC-001: Ubuntu 26.04 で venv が壊れた障害の記録',
            href: `${AWAJI_AGENT_REPO}/blob/master/docs/incidents/INC-001-ubuntu26-venv-broken.md`,
          },
        ],
      },
      {
        id: 'ban-prevention',
        title: 'サーバーの BAN を事前に防ぐ策',
        body: 'Discord では、一人の違反投稿でサーバーごと処分され、投稿していない参加者までアカウントを制限された例が出ています。そこで、違反投稿を「あとから消す」のではなく「投稿させない」方針にして、4項目の案をサーバーオーナーに説明し、了承を得ました。実装したのは、そのうち1番の、配信外の #配信コメント を自動でロックする機能だけです。テスト環境では動作を確認しましたが、本番に入れる PR はまだマージしていません。残りの3項目は未着手です。',
        // PR #157（ADR-039 を含む）がマージされたら ADR-039 へのリンクに変えてよい
        links: [
          {
            label: 'Issue #154: サーバーの BAN を事前に防ぐ',
            href: `${AWAJI_AGENT_REPO}/issues/154`,
          },
        ],
      },
    ],
  },
  {
    kind: 'timeline',
    id: 'offevent-lp',
    number: '02',
    role: 'LP制作担当',
    title: '淡路帝国オフイベント（2027.3.6 ラピスホール神戸）告知LP',
    background:
      '社畜天狗さんが主催する着席160〜200名規模のオフイベントで、告知LPと並行して、当日運営システムも計画していました。',
    decision:
      '運営システムの設計方針で相方と意見が衝突しました。運営側から、当日に使いこなせるか、スタッフの訓練が必要になる、という理由で不要と判断され、思い切って使わないと決めました。',
    reflection:
      '作る前に「誰が使うのか」「誰のために必要なのか」「何が求められているのか」を聞き取れていませんでした。',
    result:
      '開発前にビジョンと需要を聞き取り、仲間と共有してから手を動かす姿勢を身につけました。LPは公開・運用中です。',
    bridge:
      'CASE 01 の「目的の再共有」と同じく、作る前に目標をそろえることの大切さを学びました。',
    // リポジトリは非公開なので GitHub へはリンクしない
    links: [
      { label: 'イベントLP', href: 'https://event.awajiempire.net/' },
      {
        label: '社畜天狗さんの YouTube チャンネル',
        href: 'https://www.youtube.com/@Shachiku_Tengu',
      },
    ],
  },
  {
    kind: 'nedo',
    id: 'nedo',
    number: '03',
    program: 'NEDO懸賞金活用型プログラム Season 2',
    team: 'チャイルドリーム',
    theme:
      '量子コンピュータによる双方向型動的教育教材・学習方針（能力測定のためのテスト問題含む）の機械生成',
    role: '生成AI・図生成エンジンなど、問題作成に関わる実装を担当',
    history:
      'Season 1 にも参加しましたが、受賞はしませんでした。その挑戦が Season 2 につながり、書類審査を通過しました。',
    links: [
      {
        label: 'Season 2 書類審査通過者一覧（NEDO）',
        href: 'https://qc-challenge.nedo.go.jp/season_2/docs/list_of_screened_applicants_20260831.pdf',
      },
      {
        label: 'Season 2 の概要（NEDO）',
        href: 'https://qc-challenge.nedo.go.jp/season_2/',
      },
      {
        label: 'Season 1 の概要（NEDO）',
        href: 'https://qc-challenge.nedo.go.jp/season_1/',
      },
    ],
    connections: [
      {
        id: 'dcon2027',
        title: 'DCON2027 への出場',
        body: 'もともとは全国高専プログラミングコンテスト（PROCON2026）への出場を目指していましたが、予選で落ちました。そこから事業内容とシステムを見直し、仲間とビジョンを共有し直して、DCON2027（全国高等専門学校ディープラーニングコンテスト）にチーム「香川高専 教育改革委員会」としてエントリーしました。作品「道真の神託」（AI×量子で拓く個別最適学習支援システム）で一次書類審査を通過し、いまは二次審査に向けて作品を磨いています。',
        links: [
          {
            label: 'DCON2027 一次審査通過チーム（No.69）',
            href: 'https://dcon.ai/teams/#1st',
          },
        ],
      },
      {
        id: 'jqca',
        title: 'JQCA への参画',
        body: 'NEDO でのプロジェクトリーダーが日本量子コンピューティング協会（JQCA）の支部員になったことで、こうした団体があることを知りました。量子コンピュータに取り組む楽しさや社会的な意義を広める活動をやってみたいと思い、JQCA に参画して大阪支部に所属しています。日本生成AI協会（JGAIA）にも所属しています。',
        links: [
          {
            label: '日本量子コンピューティング協会（JQCA）',
            href: 'https://www.jqca.org/',
          },
          { label: '日本生成AI協会（JGAIA）', href: 'https://www.jgaia.org/' },
        ],
      },
      {
        id: 'kagawa-workshop',
        title: '香川高専での量子コンピューティング体験ワークショップ',
        body: '2026年12月11日、香川高専 高松キャンパスで、blueqat MCP を使った量子コンピューティング体験ワークショップの講師を務めました。主催は JQCA 愛知支部、共催は香川高専 AI社会実装教育研究センター（高松）です。題は「AIに頼むだけで、量子コンピュータを動かしてみよう」で、16名（定員30名）が参加しました。80分の中で、量子コイントスや相性を考えたチーム分けなどの基礎ハンズオン、自分で問題を決めて量子で解くプチハッカソン、成果共有の順に進めました。伝えたかったのは、日本語で頼むだけで始められる入口の低さ、ルールを罰点で書く定式化の考え方、普通の方法の答えと比べて結果を疑う習慣の3点です。「量子のほうが速い」という話ではないことも伝えました。教材には、自分の blueqat-mcp-playground（使用例集）と quantum-visualizer を使いました。クロージング後の名刺交換会では、参加者や関係者とのつながりが広がりました。登壇資料は、blueqat の湊雄一郎さんが X で取り上げてくださいました。',
        links: [
          {
            label: '開催のお知らせ（香川高専）',
            href: 'https://www.kagawa-nct.ac.jp/news-detail/?id=10901',
          },
          {
            label: '登壇資料（Speaker Deck）',
            href: 'https://speakerdeck.com/wanyaldee/kagawa-quantum-event-workshop-slides-public-draft1',
          },
          {
            label: '湊雄一郎さんの投稿（X）',
            href: 'https://x.com/MinatoYuichiro/status/2131335676654494041',
          },
        ],
      },
    ],
  },
]
