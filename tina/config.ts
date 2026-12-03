import { defineConfig } from 'tinacms';

const branch =
  process.env.TINA_BRANCH ||
  process.env.GITHUB_BRANCH ||
  process.env.HEAD ||
  'main';

export default defineConfig({
  branch,
  clientId: process.env.TINA_PUBLIC_CLIENT_ID ?? null,
  token: process.env.TINA_TOKEN ?? null,

  build: {
    outputFolder: 'admin',
    publicFolder: 'public',
  },
  media: {
    tina: {
      mediaRoot: 'uploads',
      publicFolder: 'public',
    },
  },

  schema: {
    collections: [
      /* 목록으로 다루는 유일한 컬렉션 */
      {
        name: 'artist',
        label: 'Artist',
        path: 'content/artists',
        format: 'md',
        fields: [
          {
            name: 'name',
            label: '이름',
            type: 'string',
            isTitle: true,
            required: true,
          },
          {
            name: 'no',
            label: '인덱스 번호',
            type: 'number',
            required: true,
            description: '메뉴와 표의 순서를 정합니다.',
          },
          { name: 'roles', label: '역할', type: 'string', list: true },
          { name: 'genres', label: '장르', type: 'string', list: true },
          { name: 'since', label: '활동 시작', type: 'string' },
          { name: 'base', label: '거점', type: 'string' },
          {
            name: 'extra',
            label: '기타 정보',
            type: 'object',
            list: true,
            description: '정보 목록에 한 줄씩 더합니다.',
            ui: { itemProps: (item) => ({ label: item?.label }) },
            fields: [
              { name: 'label', label: '항목', type: 'string' },
              { name: 'value', label: '내용', type: 'string' },
            ],
          },
          {
            name: 'links',
            label: '외부 링크',
            type: 'object',
            list: true,
            ui: { itemProps: (item) => ({ label: item?.label }) },
            fields: [
              { name: 'label', label: '이름', type: 'string' },
              { name: 'url', label: 'URL', type: 'string' },
            ],
          },
          {
            name: 'profileImage',
            label: '프로필 이미지',
            type: 'image',
          },
          { name: 'profileCaption', label: '프로필 캡션', type: 'string' },
          {
            name: 'gallery',
            label: '이미지',
            type: 'object',
            list: true,
            description:
              '소개 글과 프로젝트 표 사이에 놓입니다. 모바일에서는 한 칸 안에서 자동으로 넘어갑니다.',
            ui: {
              itemProps: (item) => ({
                label: item?.caption || item?.image || '이미지',
              }),
            },
            fields: [
              { name: 'image', label: '이미지', type: 'image' },
              { name: 'caption', label: '캡션', type: 'string' },
            ],
          },
          { name: 'body', label: '소개', type: 'rich-text', isBody: true },
        ],
      },

      /* 프로젝트는 아티스트와 분리해 둔다. 여럿이 함께한 작업을
         한 문서로 관리하기 위해서다 */
      {
        name: 'work',
        label: 'Project',
        path: 'content/works',
        format: 'md',
        fields: [
          {
            name: 'title',
            label: '제목',
            type: 'string',
            isTitle: true,
            required: true,
          },
          {
            name: 'artists',
            label: '참여 아티스트',
            type: 'object',
            list: true,
            description: '고른 순서대로 표에 나옵니다.',
            ui: {
              itemProps: (item) => ({
                label: item?.artist
                  ? String(item.artist).replace(/^.*\/artists\//, '').replace(/\.md$/, '')
                  : '아티스트',
              }),
            },
            fields: [
              {
                name: 'artist',
                label: '아티스트',
                type: 'reference',
                collections: ['artist'],
              },
            ],
          },
          { name: 'type', label: '분류', type: 'string' },
          { name: 'year', label: '연도', type: 'string' },
          {
            name: 'image',
            label: '이미지',
            type: 'image',
            description: '표에서 줄을 눌러 펼치면 보입니다.',
          },
          { name: 'imageCaption', label: '이미지 캡션', type: 'string' },
          {
            name: 'body',
            label: '내용',
            type: 'rich-text',
            isBody: true,
            description: '이미지와 함께 모두 비우면 그 줄은 펼쳐지지 않습니다.',
          },
        ],
      },

      /* 아래 셋은 문서 하나짜리라 사이드바의 Site 아래에서 바로 열린다 */
      {
        name: 'home',
        label: 'Home',
        path: 'content/home',
        format: 'md',
        ui: {
          global: true,
          allowedActions: { create: false, delete: false },
        },
        fields: [
          {
            name: 'image',
            label: '이미지',
            type: 'image',
          },
          { name: 'imageCaption', label: '이미지 캡션', type: 'string' },
          { name: 'body', label: '본문', type: 'rich-text', isBody: true },
        ],
      },

      {
        name: 'contact',
        label: 'Contact',
        path: 'content/contact',
        format: 'md',
        ui: {
          global: true,
          allowedActions: { create: false, delete: false },
        },
        fields: [
          { name: 'body', label: '본문', type: 'rich-text', isBody: true },
        ],
      },

      {
        name: 'settings',
        label: 'Settings',
        path: 'content/settings',
        format: 'json',
        ui: {
          global: true,
          allowedActions: { create: false, delete: false },
        },
        fields: [
          { name: 'description', label: '사이트 설명', type: 'string' },
          {
            name: 'notice',
            label: '공지 문구',
            type: 'string',
            description:
              '맨 위 검은 띠에 나옵니다. 비우면 띠가 사라지고, 문구를 바꾸면 닫았던 사람에게도 다시 보입니다.',
          },
          {
            name: 'noticeUrl',
            label: '공지 링크',
            type: 'string',
            description: '공지를 눌렀을 때 열릴 주소. 비우면 글자만 놓입니다.',
          },
          {
            name: 'shopLabel',
            label: 'Shop 메뉴 이름',
            type: 'string',
            description: '비우면 Shop으로 나옵니다.',
          },
          {
            name: 'shopUrl',
            label: 'Shop 링크',
            type: 'string',
            description: '외부 주소는 새 창으로 열립니다. 비우면 홈으로 갑니다.',
          },
          { name: 'contactEmail', label: '대표 이메일', type: 'string' },
          {
            name: 'copyright',
            label: '푸터 저작권 문구',
            type: 'string',
            description: '비우면 © 연도 ARCHYPE 로 자동으로 채웁니다.',
          },
          {
            name: 'socials',
            label: '링크',
            type: 'object',
            list: true,
            description: '푸터에 적은 순서대로 나옵니다.',
            ui: { itemProps: (item) => ({ label: item?.label }) },
            fields: [
              { name: 'label', label: '이름', type: 'string' },
              { name: 'url', label: 'URL', type: 'string' },
            ],
          },
        ],
      },
    ],
  },
});
