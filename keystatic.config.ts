import { config, collection, singleton, fields } from '@keystatic/core';
import { block } from '@keystatic/core/content-components';
import { imageListInput } from './src/keystatic/imageListInput.js';

const image = (label: string) =>
  fields.image({
    label,
    directory: 'public/uploads',
    publicPath: '/uploads/',
  });

const video = block({
  label: '영상',
  description: '유튜브나 비메오 주소를 붙여 넣으면 본문에 재생창이 놓입니다.',
  schema: {
    url: fields.text({
      label: '영상 주소',
      description: '공유 주소나 퍼가기 코드 둘 다 됩니다.',
      validation: { isRequired: true },
    }),
  },
});

const music = block({
  label: '음악',
  description: '스포티파이, 애플뮤직, 사운드클라우드 주소를 붙여 넣으면 본문에 재생창이 놓입니다.',
  schema: {
    url: fields.text({
      label: '음악 주소',
      description: '공유 주소나 퍼가기 코드 둘 다 됩니다.',
      validation: { isRequired: true },
    }),
  },
});

const body = (label: string, components = {}) =>
  fields.markdoc({
    label,
    extension: 'md',
    options: {
      image: { directory: 'public/uploads', publicPath: '/uploads/' },
    },
    components,
  });

const imageList = (label: string, description?: string) => ({
  ...fields.array(image('이미지'), { label, description }),
  Input: imageListInput,
});

export default config({
  storage: import.meta.env?.DEV
    ? { kind: 'local' }
    : { kind: 'github', repo: 'gyeon2357/archype', branchPrefix: 'main' },

  ui: {
    brand: { name: 'ARCHYPE' },
    navigation: {
      콘텐츠: ['artist', 'work'],
      페이지: ['home', 'contact'],
      '사이트 설정': ['settings'],
    },
  },

  collections: {
    artist: collection({
      label: 'Artist',
      path: 'content/artists/*',
      slugField: 'name',
      format: { contentField: 'content' },
      columns: ['order', 'name'],
      entryLayout: 'form',
      schema: {
        order: fields.integer({
          label: '순서',
          description: '메뉴와 표의 순서를 정합니다.',
          validation: { isRequired: true },
        }),
        name: fields.slug({
          name: { label: '아티스트명' },
          slug: { label: '주소에 쓸 이름', description: '예: benni-gate' },
        }),
        genres: fields.array(fields.text({ label: '장르 및 역할' }), {
          label: '장르 및 역할',
          itemLabel: (item) => item.value,
        }),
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
            label: '외부 링크',
            itemLabel: (item) => item.fields.label.value || '링크',
          }
        ),
        profileImage: image('프로필 이미지'),
        profileCaption: fields.text({ label: '프로필 캡션' }),
        gallery: imageList(
          '이미지',
          '소개 글과 프로젝트 표 사이에 놓입니다. 모바일에서는 한 칸 안에서 자동으로 넘어갑니다.'
        ),
        content: body('소개', { video }),
      },
    }),

    work: collection({
      label: 'Project',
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
        content: body('내용', { video, music }),
      },
    }),
  },

  singletons: {
    home: singleton({
      label: 'Home',
      path: 'content/home/index',
      format: { contentField: 'content' },
      schema: {
        image: image('이미지'),
        imageCaption: fields.text({ label: '이미지 캡션' }),
        content: body('본문'),
      },
    }),

    contact: singleton({
      label: 'Contact',
      path: 'content/contact/index',
      format: { contentField: 'content' },
      schema: {
        links: fields.array(
          fields.object({
            label: fields.text({ label: '이름' }),
            url: fields.text({ label: '주소', description: '메일은 mailto:주소 로 적습니다.' }),
          }),
          {
            label: '링크',
            description: '본문 위에 적은 순서대로 놓입니다.',
            itemLabel: (item) => item.fields.label.value || '링크',
          }
        ),
        content: body('본문'),
      },
    }),

    settings: singleton({
      label: 'Setting',
      path: 'content/settings/index',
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
