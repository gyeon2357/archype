import { config, collection, singleton, fields } from '@keystatic/core';

const image = (label: string) =>
  fields.image({
    label,
    directory: 'public/uploads',
    publicPath: '/uploads/',
  });

const body = (label: string) =>
  fields.markdoc({ label, extension: 'md' });

export default config({
  storage: import.meta.env.DEV
    ? { kind: 'local' }
    : { kind: 'github', repo: 'gyeon2357/archype' },

  ui: {
    brand: { name: 'ARCHYPE' },
    navigation: {
      콘텐츠: ['artist', 'work'],
      페이지: ['home', 'contact', 'settings'],
    },
  },

  collections: {
    artist: collection({
      label: '아티스트',
      path: 'content/artists/*',
      slugField: 'name',
      format: { contentField: 'content' },
      columns: ['order', 'name'],
      entryLayout: 'form',
      schema: {
        name: fields.slug({
          name: { label: '이름' },
          slug: { label: '주소에 쓸 이름', description: '예: benni-gate' },
        }),
        order: fields.integer({
          label: '인덱스 번호',
          description: '메뉴와 표의 순서를 정합니다.',
          validation: { isRequired: true },
        }),
        roles: fields.array(fields.text({ label: '역할' }), {
          label: '역할',
          itemLabel: (item) => item.value,
        }),
        genres: fields.array(fields.text({ label: '장르' }), {
          label: '장르',
          itemLabel: (item) => item.value,
        }),
        since: fields.text({ label: '활동 시작' }),
        base: fields.text({ label: '거점' }),
        extra: fields.array(
          fields.object({
            label: fields.text({ label: '항목' }),
            value: fields.text({ label: '내용' }),
          }),
          {
            label: '기타 정보',
            description: '정보 목록에 한 줄씩 더합니다.',
            itemLabel: (item) => item.fields.label.value || '항목',
          }
        ),
        links: fields.array(
          fields.object({
            label: fields.text({ label: '이름' }),
            url: fields.url({ label: 'URL' }),
          }),
          {
            label: '링크',
            itemLabel: (item) => item.fields.label.value || '링크',
          }
        ),
        profileImage: image('프로필 이미지'),
        profileCaption: fields.text({ label: '프로필 캡션' }),
        gallery: fields.array(
          fields.object({
            image: image('이미지'),
            caption: fields.text({ label: '캡션' }),
          }),
          {
            label: '이미지',
            description:
              '소개 글과 프로젝트 표 사이에 놓입니다. 모바일에서는 한 칸 안에서 자동으로 넘어갑니다.',
            itemLabel: (item) => item.fields.caption.value || '이미지',
          }
        ),
        content: body('소개'),
      },
    }),

    work: collection({
      label: '프로젝트',
      path: 'content/works/*',
      slugField: 'title',
      format: { contentField: 'content' },
      columns: ['year', 'title'],
      entryLayout: 'form',
      schema: {
        title: fields.slug({
          name: { label: '제목' },
          slug: { label: '주소에 쓸 이름' },
        }),
        artists: fields.array(
          fields.relationship({ label: '아티스트', collection: 'artist' }),
          {
            label: '참여 아티스트',
            description: '고른 순서대로 표에 나옵니다.',
            itemLabel: (item) => item.value ?? '아티스트',
          }
        ),
        type: fields.text({ label: '분류' }),
        year: fields.text({ label: '연도' }),
        image: image('이미지'),
        imageCaption: fields.text({ label: '이미지 캡션' }),
        content: body('내용'),
      },
    }),
  },

  singletons: {
    home: singleton({
      label: 'Home',
      path: 'content/home',
      format: { contentField: 'content' },
      schema: {
        image: image('이미지'),
        imageCaption: fields.text({ label: '이미지 캡션' }),
        content: body('본문'),
      },
    }),

    contact: singleton({
      label: 'Contact',
      path: 'content/contact',
      format: { contentField: 'content' },
      schema: {
        content: body('본문'),
      },
    }),

    settings: singleton({
      label: 'Settings',
      path: 'content/settings',
      format: { data: 'json' },
      schema: {
        description: fields.text({ label: '사이트 설명' }),
        notice: fields.text({
          label: '공지 문구',
          description:
            '맨 위 검은 띠에 나옵니다. 비우면 띠가 사라지고, 문구를 바꾸면 닫았던 사람에게도 다시 보입니다.',
        }),
        noticeUrl: fields.text({
          label: '공지 링크',
          description: '공지를 눌렀을 때 열릴 주소. 비우면 글자만 놓입니다.',
        }),
        shopLabel: fields.text({
          label: 'Shop 이름',
          description: '비우면 Shop으로 나옵니다.',
        }),
        shopUrl: fields.text({
          label: 'Shop 링크',
          description: '외부 주소는 새 창으로 열립니다. 비우면 홈으로 갑니다.',
        }),
        contactEmail: fields.text({ label: '대표 이메일' }),
        copyright: fields.text({
          label: '저작권 문구',
          description: '비우면 © 연도 ARCHYPE 로 자동으로 채웁니다.',
        }),
        socials: fields.array(
          fields.object({
            label: fields.text({ label: '이름' }),
            url: fields.url({ label: 'URL' }),
          }),
          {
            label: '링크',
            description: '푸터에 적은 순서대로 나옵니다.',
            itemLabel: (item) => item.fields.label.value || '링크',
          }
        ),
      },
    }),
  },
});
