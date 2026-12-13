import { describe, expect, it } from 'vite-plus/test'
import { content } from './index.ts'
import { findPendingContent, PENDING, withoutPending } from './pending.ts'
import type { Case, Content, Link } from './types.ts'

const NEDO_PDF =
  'https://qc-challenge.nedo.go.jp/season_2/docs/list_of_screened_applicants_20260831.pdf'
const NEDO_PROGRAM = 'NEDO懸賞金活用型プログラム'

function allLinks(c: Content): Link[] {
  const caseLinks = c.cases.flatMap((x) => [
    ...x.links,
    ...(x.kind === 'timeline'
      ? (x.ongoing ?? []).flatMap((o) => o.links)
      : x.connections.flatMap((o) => o.links)),
  ])
  return [...c.profile.contacts, c.profile.avatar.credit, ...caseLinks]
}

function findCase(id: string): Case {
  const found = content.cases.find((c) => c.id === id)
  if (!found) throw new Error(`case ${id} not found`)
  return found
}

describe('profile', () => {
  it('連絡先は仕様の5つと一致する', () => {
    expect(content.profile.contacts.map((l) => l.href)).toEqual([
      'mailto:gooya.3322@gmail.com',
      'mailto:k-okada@jqca.org',
      'https://github.com/Wanyaldee',
      'https://x.com/Gooya3322',
      'https://www.instagram.com/gooya3322',
    ])
  })
})

describe('avatar', () => {
  it('アイコンは ᴸⁱʸ さんの作品としてクレジットされる', () => {
    expect(content.profile.avatar.src).toBe('/avatar_all.jpg')
    expect(content.profile.avatar.credit.href).toBe('https://x.com/zZ5lALiyp')
    expect(content.profile.avatar.credit.label).toContain('ᴸⁱʸ')
  })
})

describe('links', () => {
  it('すべてのリンクは https:// か mailto:', () => {
    for (const link of allLinks(content)) {
      expect(link.href).toMatch(/^(https:\/\/|mailto:)/)
    }
  })
})

describe('cases', () => {
  it('並び順は Awaji → オフイベントLP → NEDO', () => {
    expect(content.cases.map((c) => c.id)).toEqual([
      'awaji-agent',
      'offevent-lp',
      'nedo',
    ])
  })

  it('NEDO はプログラム名・チーム名・課題名・役割・経緯・リンク以外を持たない', () => {
    const nedo = findCase('nedo')
    expect(Object.keys(nedo).sort()).toEqual([
      'connections',
      'history',
      'id',
      'kind',
      'links',
      'number',
      'program',
      'role',
      'team',
      'theme',
    ])
    if (nedo.kind !== 'nedo') throw new Error('nedo expected')
    expect(nedo.links.map((l) => l.href)).toEqual([
      NEDO_PDF,
      'https://qc-challenge.nedo.go.jp/season_2/',
      'https://qc-challenge.nedo.go.jp/season_1/',
    ])
  })

  it('NEDO は「NEDO懸賞金活用型プログラム」の Season 2 と書く', () => {
    const nedo = findCase('nedo')
    if (nedo.kind !== 'nedo') throw new Error('nedo expected')
    expect(nedo.program).toBe(`${NEDO_PROGRAM} Season 2`)
  })

  it('Season 1 で受賞しなかったことと、Season 2 につながったことを書く', () => {
    const nedo = findCase('nedo')
    if (nedo.kind !== 'nedo') throw new Error('nedo expected')
    expect(nedo.history).toContain('Season 1')
    expect(nedo.history).toContain('受賞はしませんでした')
    expect(nedo.history).toContain('Season 2 につながり')
  })

  it('NEDO に触れる文では正式な名称を使う', () => {
    const texts = [
      content.profile.statement,
      ...content.values.map((v) => v.body),
    ]
    for (const text of texts.filter((t) => t.includes('NEDO'))) {
      expect(text).toContain(NEDO_PROGRAM)
    }
    expect(JSON.stringify(content)).not.toMatch(
      /NEDOプロジェクト|懸賞金チャレンジ/,
    )
  })

  it('CASE 01 の見出しは、Awaji-Empire-Agent がコミュニティ基盤そのものであると読める', () => {
    const agent = findCase('awaji-agent')
    if (agent.kind !== 'timeline') throw new Error('timeline expected')
    expect(agent.title).toBe('Awaji-Empire-Agent（700人規模コミュニティ基盤）')
  })

  it('CASE 01 で「ありがとう」と言ったのは仲間（運営チーム）で、ES と事実がそろう', () => {
    const agent = findCase('awaji-agent')
    if (agent.kind !== 'timeline') throw new Error('timeline expected')
    expect(agent.result).toContain('仲間から')
    expect(agent.result).not.toContain('利用者から')
  })

  it('CASE 01 は承認済みの3コミットへリンクする', () => {
    const agent = findCase('awaji-agent')
    if (agent.kind !== 'timeline') throw new Error('timeline expected')
    const repo =
      'https://github.com/Awaji-Empire-Technical-Department/Awaji-Empire-Agent'
    expect(agent.links.map((l) => l.href)).toEqual([
      repo,
      `${repo}/commit/e94bb1e`,
      `${repo}/commit/b6a966d`,
      `${repo}/commit/df9fff7`,
      'https://www.youtube.com/@Shachiku_Tengu',
    ])
  })

  it('オフイベントLPは非公開リポジトリへリンクせず、公開LPへリンクする', () => {
    const lp = findCase('offevent-lp')
    if (lp.kind !== 'timeline') throw new Error('timeline expected')
    const hrefs = lp.links.map((l) => l.href)
    expect(hrefs.some((h) => h.includes('github.com'))).toBe(false)
    expect(hrefs).toContain('https://event.awajiempire.net/')
  })
})

describe('values', () => {
  it('3つの軸がこの順で並ぶ', () => {
    expect(content.values.map((v) => v.key)).toEqual([
      'principled',
      'north-star',
      'mutual',
    ])
  })
})

describe('findPendingContent', () => {
  it('PENDING を含む文字列のパスを返す', () => {
    const sample = {
      ...content,
      profile: { ...content.profile, affiliations: [] },
      cases: [],
      repositories: [],
      site: {},
      skills: [{ name: 'x', items: [{ tech: 'a', principle: PENDING }] }],
      vision: { lead: 'ok', body: [PENDING] },
    }
    expect(findPendingContent(sample)).toEqual([
      'skills[0].items[0].principle',
      'vision.body[0]',
    ])
  })

  it('PENDING がなければ空配列', () => {
    const sample = {
      ...content,
      profile: { ...content.profile, affiliations: [] },
      cases: [],
      repositories: [],
      site: {},
      skills: [],
      vision: { lead: 'ok', body: ['ok'] },
    }
    expect(findPendingContent(sample)).toEqual([])
  })
})

describe('withoutPending', () => {
  it('PENDING とその直前の区切りを取り除く', () => {
    expect(withoutPending(`Kagawa College, ${PENDING}`)).toBe('Kagawa College')
  })

  it('全体が PENDING なら空文字', () => {
    expect(withoutPending(PENDING)).toBe('')
  })

  it('PENDING を含まなければそのまま', () => {
    expect(withoutPending('岡田 昊也')).toBe('岡田 昊也')
  })
})

describe('表記', () => {
  it('「北極星」という比喩を使わない', () => {
    expect(JSON.stringify(content)).not.toContain('北極星')
    expect(JSON.stringify(content)).not.toContain('North Star')
  })
})

describe('文体', () => {
  // 文章（名詞句ではないもの）はすべて です・ます 調で書く
  function prose(c: Content): string[] {
    const timeline = c.cases.flatMap((x) =>
      x.kind === 'timeline'
        ? [
            x.background,
            x.decision,
            x.reflection,
            x.result,
            x.bridge ?? '',
            ...(x.ongoing ?? []).map((o) => o.body),
          ]
        : [x.history, ...x.connections.map((c) => c.body)],
    )
    const repositories = c.repositories.flatMap((r) => [
      r.overview,
      r.why,
      r.thought,
      r.now,
    ])
    return (
      [
        c.profile.statement,
        ...c.values.map((v) => v.body),
        ...timeline,
        ...c.skills.flatMap((s) => s.items.map((i) => i.principle)),
        c.vision.lead,
        ...c.vision.body,
        ...repositories,
        ...c.works.map((w) => w.overview),
      ]
        // 未確定の印（__PENDING__）は文末の判定から外す
        .map(withoutPending)
        .filter((s) => s !== '')
    )
  }

  it('すべての文が丁寧語で終わる', () => {
    const sentences = prose(content)
      .flatMap((p) => p.split('。'))
      .map((s) => s.trim())
      .filter((s) => s !== '')
    const plain = sentences.filter(
      (s) => !/(です|ます|ました|ません|でした|ましょう)」?$/.test(s),
    )
    expect(plain).toEqual([])
  })
})

describe('vision', () => {
  it('「ありがとう」の思いを主役にし、狙いすぎた一文は使わない', () => {
    expect(content.vision.lead).toBe(
      '技術の根っこにあるのは、ありがとうと言ってもらえたうれしさです。',
    )
    expect(JSON.stringify(content)).not.toContain(
      '「やりたいこと」を「できる」',
    )
  })
})

describe('license', () => {
  it('コードは MIT で、LICENSE ファイルへリンクする', () => {
    expect(content.site.license.licenseHref).toBe(
      'https://github.com/Wanyaldee/Wanyaldee.github.io/blob/main/LICENSE',
    )
    expect(content.site.license.code).toContain('MIT')
  })

  it('文章とイラストは対象外であることを書く', () => {
    expect(content.site.license.excluded).toContain('文章')
    expect(content.site.license.excluded).toContain('イラスト')
  })
})

describe('活動の始まり（社畜天狗さんのコミュニティ）', () => {
  const CHANNEL = 'https://www.youtube.com/@Shachiku_Tengu'

  it('CASE 01・02 の背景に社畜天狗さんのコミュニティを書き、チャンネルへリンクする', () => {
    for (const id of ['awaji-agent', 'offevent-lp']) {
      const item = findCase(id)
      if (item.kind !== 'timeline') throw new Error('timeline expected')
      expect(item.background).toContain('社畜天狗さん')
      expect(item.links.map((l) => l.href)).toContain(CHANNEL)
    }
    const agent = findCase('awaji-agent')
    if (agent.kind !== 'timeline') throw new Error('timeline expected')
    expect(agent.background).toContain('活動の始まり')
  })

  it('一覧ページの Awaji-Empire-Agent とオフイベントLPにも書き、チャンネルへリンクする', () => {
    const agent = content.repositories.find(
      (r) => r.id === 'Awaji-Empire-Technical-Department/Awaji-Empire-Agent',
    )
    expect(agent?.why).toContain('社畜天狗さん')
    expect(agent?.relatedLinks?.map((l) => l.href)).toContain(CHANNEL)
    const lp = content.works.find((w) => w.id === 'offevent-lp')
    expect(lp?.overview).toContain('社畜天狗さん')
    expect(lp?.relatedLinks?.map((l) => l.href)).toContain(CHANNEL)
  })
})

describe('CASE 01 で取り組んでいること（途中）', () => {
  const REPO =
    'https://github.com/Awaji-Empire-Technical-Department/Awaji-Empire-Agent'

  function ongoing() {
    const item = findCase('awaji-agent')
    if (item.kind !== 'timeline') throw new Error('timeline expected')
    return item.ongoing ?? []
  }

  it('監視と BAN の予防策の2つを、この順で書く', () => {
    expect(ongoing().map((o) => o.id)).toEqual(['monitoring', 'ban-prevention'])
  })

  it('監視は役割分担・前提の監視と、途中であること（残る問題・Collector 未導入）を書く', () => {
    const monitoring = ongoing()[0]
    for (const part of [
      '判断して知らせる',
      '集めて運ぶ',
      'INC-001',
      '前提',
      'まだ途中',
      'TLS',
      'Discord に通知が届かない',
      'Collector はまだ立てていません',
    ]) {
      expect(monitoring.body).toContain(part)
    }
    expect(monitoring.links.map((l) => l.href)).toEqual([
      `${REPO}/blob/master/docs/adr/031-040/035-opentelemetry-introduction.md`,
      `${REPO}/blob/master/docs/adr/031-040/034-zabbix-monitoring-introduction.md`,
      `${REPO}/blob/master/docs/adr/031-040/036-opentelemetry-app-tracing.md`,
      `${REPO}/blob/master/docs/incidents/INC-001-ubuntu26-venv-broken.md`,
    ])
  })

  it('BAN の予防策は、1番だけ実装し本番は未反映であることを書き、Issue #154 へリンクする', () => {
    const ban = ongoing()[1]
    for (const part of [
      '投稿させない',
      '了承',
      '1番',
      'まだマージしていません',
    ]) {
      expect(ban.body).toContain(part)
    }
    expect(ban.links.map((l) => l.href)).toEqual([`${REPO}/issues/154`])
  })

  it('完了したと読める書き方をしない', () => {
    const text = JSON.stringify(ongoing())
    expect(text).not.toMatch(
      /監視しています|アラートが届きます|BAN 対策を導入しました/,
    )
  })
})

describe('NEDO からのつながり', () => {
  function nedo() {
    const item = findCase('nedo')
    if (item.kind !== 'nedo') throw new Error('nedo expected')
    return item
  }

  it('DCON2027、JQCA、香川高専のワークショップの3つを、この順で書く', () => {
    expect(nedo().connections.map((c) => c.id)).toEqual([
      'dcon2027',
      'jqca',
      'kagawa-workshop',
    ])
  })

  it('DCON2027 は、PROCON2026 の予選で落ちたところから一次審査通過までを書く', () => {
    const dcon = nedo().connections[0]
    for (const part of [
      'PROCON2026',
      '予選で落ちました',
      '香川高専 教育改革委員会',
      '道真の神託',
      '一次書類審査を通過',
      '二次審査',
    ]) {
      expect(dcon.body).toContain(part)
    }
    expect(dcon.links.map((l) => l.href)).toEqual([
      'https://dcon.ai/teams/#1st',
    ])
  })

  it('JQCA は、プロジェクトリーダーをきっかけに参画したことと JGAIA への所属を書く', () => {
    const jqca = nedo().connections[1]
    for (const part of ['プロジェクトリーダー', '大阪支部', 'JGAIA']) {
      expect(jqca.body).toContain(part)
    }
    expect(jqca.links.map((l) => l.href)).toEqual([
      'https://www.jqca.org/',
      'https://www.jgaia.org/',
    ])
  })

  it('香川高専のワークショップは、講師を務めたことと伝えたかったことを書く', () => {
    const workshop = nedo().connections[2]
    for (const part of [
      '12月11日',
      'ワークショップ',
      '講師',
      'AIに頼むだけで、量子コンピュータを動かしてみよう',
      '16名',
      '罰点',
      '量子のほうが速い',
      'blueqat-mcp-playground',
      'quantum-visualizer',
    ]) {
      expect(workshop.body).toContain(part)
    }
    expect(workshop.links.map((l) => l.href)).toEqual([
      'https://www.kagawa-nct.ac.jp/news-detail/?id=10901',
      'https://speakerdeck.com/wanyaldee/kagawa-quantum-event-workshop-slides-public-draft1',
      'https://x.com/MinatoYuichiro/status/2131335676654494041',
    ])
  })

  it('ワークショップの反応（好評など）や、湊さんの投稿を強めた言い方は書かない', () => {
    expect(nedo().connections[2].body).not.toMatch(/好評|評価|絶賛/)
  })

  it('所属に日本生成AI協会（JGAIA）を加える', () => {
    expect(content.profile.affiliations.map((a) => a.ja)).toContain(
      '日本生成AI協会（JGAIA）所属',
    )
  })
})
