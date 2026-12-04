/* Baekgu's Seoul Walks — v0.1
   Vanilla JS, no build step, no keys, no account. */
(function () {
  'use strict';

  const DATA = window.BAEKGU_DATA;
  if (!DATA) { document.getElementById('app').innerHTML = '<p style="padding:40px;text-align:center">Data failed to load.</p>'; return; }
  const COURSES = DATA.courses;
  const PASS_PRICE = DATA.meta.price_usd;
  const IMG = { avatar: 'img/baekgu-avatar.png', dog: 'img/baekgu-walk.png', hero: 'img/baekgu-hero.png' };
  const CREDITS = window.PHOTO_CREDITS || {};
  const INLINE_PHOTOS = window.BAEKGU_PHOTOS || {};   // set by the single-file build

  function coursePhoto(id) {
    return INLINE_PHOTOS[id] || `img/courses/${id}.jpg`;
  }

  /* Real photo on top of the offline SVG sketch. The sketch stays underneath as the
     fallback: if the photo cannot load, the layer removes itself and the drawing shows. */
  function photoLayer(c, modifier, withDog) {
    const src = coursePhoto(c.id);
    return `<div class="photo-layer ${modifier || ''}">
      <img class="photo" src="${src}" alt="${h(L(c.title))}" loading="lazy" decoding="async"
        onload="this.parentNode.classList.add('on')"
        onerror="this.parentNode.remove()">
      <span class="photo-shade"></span>
      ${withDog === false ? '' : '<img class="photo-dog" src="' + IMG.dog + '" alt="" aria-hidden="true">'}
    </div>`;
  }

  function hydratePhotos() {
    document.querySelectorAll('.photo-layer').forEach(layer => {
      const img = layer.querySelector('img.photo');
      if (!img) return;
      if (img.complete) {
        if (img.naturalWidth) layer.classList.add('on');
        else layer.remove();
      }
    });
  }

  const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
  const ICON = {
    back: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    share: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0L8 8m4-4l4 4"/><path d="M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5"/></svg>',
    heart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 5.6a5 5 0 00-7.1 0L12 7.3l-1.7-1.7a5 5 0 10-7.1 7.1L12 21l8.8-8.3a5 5 0 000-7.1z"/></svg>',
    heartOn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.8 5.6a5 5 0 00-7.1 0L12 7.3l-1.7-1.7a5 5 0 10-7.1 7.1L12 21l8.8-8.3a5 5 0 000-7.1z"/></svg>',
    lock: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="10" width="16" height="10" rx="2.5"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>',
    check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    clock: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    walk: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4" r="2"/><path d="M11 22l2-6-3-2 1-5 3 3 3 1"/><path d="M9 14l-2 4"/></svg>',
    pin: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.4 7-11a7 7 0 10-14 0c0 4.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    compass: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
    ticket: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M15 6v12" stroke-dasharray="2 2.6"/><circle cx="8" cy="12" r="1.5"/></svg>',
    info: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    maps: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>',
    bulb: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3z"/></svg>',
    locate: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none"/></svg>'
  };

  const UI = {
    en: {
      brand: "Baekgu's Seoul", brandSub: 'Seoul Walks',
      navWalks: 'Walks', navPass: 'Trip Pass', navInfo: 'Info',
      eyebrow: 'SEOUL, ON FOOT',
      h1: 'Fourteen quiet walks.<br><em>One very good dog.</em>',
      lead: 'Hanok alleys, river paths and market corners, in the exact order you should walk them. Works offline. No account, ever.',
      chipWalks: '14 walks', chipStops: '100 stops', chipOffline: 'Works offline', chipPrice: '$6.99 once',
      search: 'Search hanok, cafe, river, market…',
      all: 'All', freeOnly: 'Free', passOnly: 'Trip Pass', saved: 'Saved',
      routes: 'The walks', routesSub: 'Three are free. Eleven live in the Trip Pass.',
      free: 'Free', pass: 'Trip Pass', done: 'Done',
      distance: 'Distance', time: 'Time', stops: 'Stops', grade: 'Grade',
      startWalking: 'Start walking', stopWalking: 'End walk', nextStop: 'Next stop',
      whyWalk: 'Why this walk', baekguSays: 'Baekgu says',
      route: 'The route', tapStop: 'Tap a stop for the story and directions',
      markDone: 'Mark done', doneMark: 'Done ✓', navigate: 'Open in',
      naver: 'Naver Map', kakao: 'Kakao Map', apple: 'Apple Maps', web: 'Web map',
      liveMap: 'Live map', offlineMap: 'Offline route sketch', mapUnavailable: 'Map tiles unavailable — route sketch',
      locate: 'My location', recenter: 'Recenter',
      passTitle: 'Trip Pass', passLead: 'One payment. All eleven paid walks, permanently. No subscription, no account.',
      passCta: 'Unlock all 11 walks — $6.99', passRestore: 'Restore purchase', passPreview: 'Preview the locked walks',
      passOwned: 'Trip Pass active', passOwnedSub: 'All 14 walks are open on this device.',
      unlockTitle: 'Unlock the other eleven', unlockLead: 'You have walked three. The rest of Seoul is behind this one small door.',
      unlockList: ['All 11 Trip Pass walks, permanently', 'Every stop, story and Baekgu tip', 'Offline route sketches for all 14 walks', 'Naver & Kakao walking directions', 'New stops and fixes for these walks'],
      unlockNote: 'Demo build — checkout is simulated. No payment is taken and no card details are collected.',
      previewNote: 'Preview mode is on: the paid walks are open so you can look around. Nothing was purchased.',
      previewOn: 'Preview mode on', previewOff: 'Preview mode off',
      maybeLater: 'Maybe later', close: 'Close',
      nowWalking: 'Now walking', toNext: 'to next stop', noGeo: 'Location off',
      toastUnlocked: 'Trip Pass active on this device (demo — no charge).',
      toastPreview: 'Preview mode on — the paid walks are open in this build.',
      toastPreviewOff: 'Preview mode off. Paid walks are locked again.',
      toastSaved: 'Saved to your list.', toastUnsaved: 'Removed from saved.',
      toastCopied: 'Link copied.',
      toastGeo: 'Location found.', toastGeoDenied: 'Location permission denied. You can still walk the route.',
      toastRestored: 'Nothing to restore — this is a demo build.',
      toastDone: 'Nice. Next stop is waiting.',
      emptySaved: 'Nothing saved yet. Tap the heart on a walk.',
      emptySearch: 'No walk matches that. Try “hanok”, “river” or “market”.',
      lockedBanner: 'This walk is part of the Trip Pass.', lockedBtn: 'See the Trip Pass',
      offline: 'You are offline — the route sketch still works.',
      passOn: 'Trip Pass', settings: 'Language', lang: 'App language',
      aboutTitle: 'About this build', infoTitle: 'About', privacy: 'Privacy', dataTitle: 'Map & data',
      version: 'Version', updated: 'Content updated', stopsTotal: 'Stops', price: 'Price',
      aboutText: "Baekgu's Seoul Walks is a walking companion for Seoul: fourteen routes, a hundred stops, and one jindo dog who has opinions. Built as a zero-cost, offline-first app: static course data bundled in the app, free OpenFreeMap tiles, and walking directions handed to Naver or Kakao Map instead of building our own routing engine.",
      privacyText: 'No account, no sign-in, no analytics, no ads. Your saved walks and progress stay in this browser. Location is only used, with your permission, to show how far the next stop is, and it never leaves the device.',
      demoText: 'This is a v0.1 preview build. The Trip Pass button simulates a purchase locally so the unlocked screens can be reviewed; it does not charge anything. Course coordinates are curated estimates and are re-checked before any store release.',
      dataText: 'Map tiles by OpenFreeMap (free public instance, no key). Map data © OpenStreetMap contributors, ODbL. Rendering by MapLibre GL JS. Course text, Korean names and Baekgu tips are original to this app.',
      credits: 'Made for walkers who would rather look up than hurry.',
      photoTitle: 'Photographs',
      photoText: 'Course photos are real Seoul places, from Wikimedia Commons, resized for the app. Each is used under the licence shown; tap the licence to see the original file and its author.',
      offlinePacks: 'Offline packs', offlinePacksText: 'Route sketches work offline today. Full offline map tiles ship in v0.2 as bundled packs (~50 MB per district).',
      support: 'If something is wrong', supportText: 'A stop that has closed, a gate that is locked, a better bench — tell us and it goes into the next content update.',
      freeIncludes: 'Free walks', passIncludes: 'Trip Pass walks'
    },
    ko: {
      brand: '백구의 서울', brandSub: '서울 산책',
      navWalks: '산책', navPass: '트립 패스', navInfo: '정보',
      eyebrow: '걸어서 만나는 서울',
      h1: '조용한 산책 열네 개.<br><em>아주 좋은 개 한 마리.</em>',
      lead: '한옥 골목, 강변 길, 시장 모퉁이를 걸어야 할 순서 그대로. 오프라인에서도 열립니다. 가입은 없습니다.',
      chipWalks: '산책 14개', chipStops: '스팟 100곳', chipOffline: '오프라인', chipPrice: '$6.99 1회',
      search: '한옥, 카페, 한강, 시장으로 찾기…',
      all: '전체', freeOnly: '무료', passOnly: '트립 패스', saved: '저장',
      routes: '산책 코스', routesSub: '세 개는 무료, 열한 개는 트립 패스에 들어 있어요.',
      free: '무료', pass: '트립 패스', done: '완주',
      distance: '거리', time: '시간', stops: '스팟', grade: '난이도',
      startWalking: '지금 걷기', stopWalking: '산책 끝내기', nextStop: '다음 스팟',
      whyWalk: '이 길을 걷는 이유', baekguSays: '백구 한마디',
      route: '걷는 순서', tapStop: '스팟을 누르면 이야기와 길찾기가 나와요',
      markDone: '도착 표시', doneMark: '도착 ✓', navigate: '길찾기',
      naver: '네이버 지도', kakao: '카카오맵', apple: '애플 지도', web: '웹 지도',
      liveMap: '실시간 지도', offlineMap: '오프라인 경로 스케치', mapUnavailable: '지도 타일을 못 불러와 경로 스케치로 표시',
      locate: '내 위치', recenter: '코스 전체 보기',
      passTitle: '트립 패스', passLead: '한 번 결제로 유료 산책 11개를 영구히. 구독도, 계정도 없습니다.',
      passCta: '산책 11개 모두 열기 — $6.99', passRestore: '구매 복원', passPreview: '잠긴 산책 미리 보기',
      passOwned: '트립 패스 사용 중', passOwnedSub: '이 기기에서 산책 14개가 모두 열려 있어요.',
      unlockTitle: '나머지 열한 개를 열까요', unlockLead: '세 개는 걸어 보셨어요. 서울의 나머지는 이 작은 문 뒤에 있어요.',
      unlockList: ['트립 패스 산책 11개 영구 이용', '모든 스팟의 이야기와 백구 한마디', '산책 14개 오프라인 경로 스케치', '네이버·카카오 도보 길찾기', '스팟 추가와 코스 수정 업데이트'],
      unlockNote: '데모 빌드입니다. 결제는 흉내만 내고 실제로 돈이 나가지 않으며 카드 정보도 받지 않습니다.',
      previewNote: '미리 보기 모드가 켜져 있어요. 유료 산책이 열려 있지만 구매한 것은 아닙니다.',
      previewOn: '미리 보기 켜짐', previewOff: '미리 보기 꺼짐',
      maybeLater: '나중에', close: '닫기',
      nowWalking: '걷는 중', toNext: '다음 스팟까지', noGeo: '위치 꺼짐',
      toastUnlocked: '이 기기에서 트립 패스가 켜졌어요 (데모, 결제 없음).',
      toastPreview: '미리 보기 모드가 켜졌어요. 유료 산책이 열립니다.',
      toastPreviewOff: '미리 보기를 껐어요. 유료 산책이 다시 잠깁니다.',
      toastSaved: '저장했어요.', toastUnsaved: '저장에서 뺐어요.',
      toastCopied: '링크를 복사했어요.',
      toastGeo: '위치를 찾았어요.', toastGeoDenied: '위치 권한이 없어요. 그래도 코스는 걸을 수 있어요.',
      toastRestored: '복원할 구매가 없어요. 데모 빌드입니다.',
      toastDone: '좋아요. 다음 스팟이 기다려요.',
      emptySaved: '저장한 산책이 없어요. 카드의 하트를 눌러 보세요.',
      emptySearch: '그 코스는 없어요. “한옥”, “한강”, “시장”으로 찾아보세요.',
      lockedBanner: '트립 패스에 들어 있는 산책이에요.', lockedBtn: '트립 패스 보기',
      offline: '오프라인 상태예요. 경로 스케치는 그대로 열립니다.',
      passOn: '트립 패스', settings: '언어', lang: '앱 언어',
      aboutTitle: '이 빌드에 대하여', infoTitle: '정보', privacy: '개인정보', dataTitle: '지도·데이터 출처',
      version: '버전', updated: '콘텐츠 갱신', stopsTotal: '스팟', price: '가격',
      aboutText: '백구의 서울 산책은 서울을 걷는 사람을 위한 앱이에요. 산책 14개, 스팟 100곳, 그리고 할 말이 많은 진돗개 한 마리. 서버 없이 코스 데이터를 앱에 담고, 무료 OpenFreeMap 타일을 쓰고, 길찾기는 직접 만들지 않고 네이버·카카오에 넘기는 0원 구조로 만들었습니다.',
      privacyText: '계정도, 로그인도, 분석도, 광고도 없습니다. 저장한 산책과 진행 상황은 이 브라우저에만 남습니다. 위치는 허용한 경우 다음 스팟까지의 거리를 보여 주는 데만 쓰고 기기 밖으로 나가지 않습니다.',
      demoText: 'v0.1 미리 보기 빌드입니다. 트립 패스 버튼은 잠긴 화면을 확인할 수 있도록 기기 안에서 결제를 흉내만 내고 실제로 청구하지 않습니다. 코스 좌표는 직접 고른 추정값이며 스토어 출시 전에 다시 검수합니다.',
      dataText: '지도 타일 OpenFreeMap(무료 공개 인스턴스, 키 없음). 지도 데이터 © OpenStreetMap contributors, ODbL. 렌더링 MapLibre GL JS. 코스 문안·한글 이름·백구 한마디는 이 앱의 창작물입니다.',
      credits: '서두르기보다 고개를 들고 걷는 사람에게.',
      photoTitle: '사진 출처',
      photoText: '코스 사진은 위키미디어 공용의 실제 서울 사진을 앱 크기에 맞게 줄인 것입니다. 각 사진은 표시된 라이선스로 쓰이며, 라이선스를 누르면 원본 파일과 촬영자를 볼 수 있습니다.',
      offlinePacks: '오프라인 팩', offlinePacksText: '지금은 경로 스케치가 오프라인에서 열립니다. 전체 오프라인 지도 타일은 v0.2에서 동네별 팩(약 50MB)으로 들어갑니다.',
      support: '이상한 점이 있다면', supportText: '닫힌 가게, 잠긴 문, 더 좋은 벤치. 알려 주시면 다음 콘텐츠 업데이트에 반영합니다.',
      freeIncludes: '무료 산책', passIncludes: '트립 패스 산책'
    }
  };

  const KINDS = {
    station: { en: 'Station', ko: '역' }, alley: { en: 'Alley', ko: '골목' }, art: { en: 'Art', ko: '예술' },
    cafe: { en: 'Cafe', ko: '카페' }, view: { en: 'View', ko: '전망' }, park: { en: 'Park', ko: '공원' },
    street: { en: 'Street', ko: '거리' }, market: { en: 'Market', ko: '시장' }, food: { en: 'Food', ko: '먹거리' },
    river: { en: 'River', ko: '강' }, bridge: { en: 'Bridge', ko: '다리' }, tower: { en: 'Tower', ko: '타워' },
    wall: { en: 'City wall', ko: '성곽' }, palace: { en: 'Palace', ko: '궁궐' }, shrine: { en: 'Shrine', ko: '성당·성지' },
    shop: { en: 'Shop', ko: '가게' }
  };

  /* ---------- state ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('bsw.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bsw.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const S = {
    lang: store.get('lang', 'en'),
    filter: 'all',
    q: '',
    unlocked: store.get('pass', false) === true,
    preview: store.get('preview', false) === true,
    saved: store.get('saved', []),
    progress: store.get('progress', {}),
    walk: store.get('walk', null),
    myPos: null,
    view: 'home',
    courseId: null
  };
  if (!UI[S.lang]) S.lang = 'en';
  const t = k => (UI[S.lang] && UI[S.lang][k] !== undefined ? UI[S.lang][k] : UI.en[k]);
  const L = o => (o ? (o[S.lang] || o.en) : '');

  const $ = s => document.querySelector(s);
  const app = $('#app');
  function h(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function courseById(id) { return COURSES.find(c => c.id === id); }
  function nth(n) { return n; }
  const canOpen = c => c.tier === 'free' || S.unlocked || S.preview;
  const isDone = c => (S.progress[c.id] || []).length >= c.stops.length;

  /* ---------- external links ---------- */
  function naverLink(stop) {
    return `nmap://route/walk?dlat=${stop.lat}&dlng=${stop.lng}&dname=${encodeURIComponent(stop.name.ko)}&appname=com.richcompany.baekguwalks`;
  }
  function kakaoLink(course, stop) {
    return `kakaomap://route?sp=${course.start.lat},${course.start.lng}&ep=${stop.lat},${stop.lng}&by=foot`;
  }
  function webMapLink(stop) { return 'https://map.naver.com/p/search/' + encodeURIComponent(stop.name.ko); }
  function appleLink(stop) { return `https://maps.apple.com/?daddr=${stop.lat},${stop.lng}&dirflg=w`; }

  /* ---------- map ---------- */
  let map = null, mapTimer = null, mapAlive = false;

  function destroyMap() {
    if (mapTimer) { clearTimeout(mapTimer); mapTimer = null; }
    if (map) { try { map.remove(); } catch (e) {} map = null; }
    mapAlive = false;
  }

  function schematic(course) {
    const pts = [{ lat: course.start.lat, lng: course.start.lng, n: 0 }].concat(course.stops.map(s => ({ lat: s.lat, lng: s.lng, n: s.n })));
    const lats = pts.map(p => p.lat), lngs = pts.map(p => p.lng);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const W = 400, H = 290, pad = 40;
    const kx = Math.cos((minLat + maxLat) / 2 * Math.PI / 180);
    const dx = Math.max((maxLng - minLng) * kx, 1e-6), dy = Math.max(maxLat - minLat, 1e-6);
    const scale = Math.min((W - pad * 2) / dx, (H - pad * 2) / dy);
    const offX = (W - dx * scale) / 2, offY = (H - dy * scale) / 2;
    const p = pt => [offX + (pt.lng - minLng) * kx * scale, H - (offY + (pt.lat - minLat) * scale)];
    const line = pts.map(p).map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
    const dots = pts.map((pt, i) => {
      const [x, y] = p(pt);
      return `<g><circle cx="${x}" cy="${y}" r="${i === 0 ? 10 : 9}" fill="${i === 0 ? '#C4553B' : '#FFFAF0'}" stroke="#2A2118" stroke-width="2"/>
        <text x="${x}" y="${y + 3.4}" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="9.5" font-weight="700" fill="${i === 0 ? '#fff' : '#2A2118'}">${i === 0 ? 'S' : pt.n}</text></g>`;
    }).join('');
    return `<svg class="map-fallback" viewBox="0 0 400 290" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Route sketch">
      <rect width="400" height="290" fill="#F6EBD7"/>
      <g stroke="#E4D3B4" stroke-width="1">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${i * 36} H400"/>`).join('')}${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 40} 0 V290"/>`).join('')}</g>
      <path d="M0 220 C80 200 120 236 200 214 C280 192 330 226 400 206" fill="none" stroke="#DCC9A8" stroke-width="10" stroke-linecap="round" opacity="0.8"/>
      <polyline points="${line}" fill="none" stroke="${course.accent}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="8 6"/>
      ${dots}
      <text x="14" y="278" font-family="-apple-system,sans-serif" font-size="9" fill="#8A7357">Offline route sketch · ${course.distance_km} km · ${course.stops.length} stops</text>
    </svg>`;
  }

  function mountMap(course) {
    const wrap = $('#mapWrap');
    if (!wrap) return;
    destroyMap();
    const chips = $('#mapChips');
    const setChip = (cls, text) => { if (chips) chips.innerHTML = `<span class="map-chip ${cls}"><span class="dot"></span>${h(text)}</span>`; };
    setChip('', t('liveMap'));
    if (!window.maplibregl) { fallback(); return; }

    try {
      map = new maplibregl.Map({
        container: 'map',
        style: STYLE_URL,
        center: [course.stops[0].lng, course.stops[0].lat],
        zoom: 14,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false
      });
    } catch (e) { fallback(); return; }

    map.addControl(new maplibregl.AttributionControl({ compact: true }));
    const pts = course.stops.map(s => [s.lng, s.lat]);
    pts.unshift([course.start.lng, course.start.lat]);
    const bounds = new maplibregl.LngLatBounds(pts[0], pts[0]);
    pts.forEach(p => bounds.extend(p));
    const fit = () => { try { map.fitBounds(bounds, { padding: { top: 46, bottom: 42, left: 42, right: 42 }, maxZoom: 16.2, duration: 0 }); } catch (e) {} };
    window.__bswRecenter = fit;

    const mkMarker = (stop) => {
      const el = document.createElement('div');
      el.className = 'pin' + (stop.n === 0 ? ' start' : '');
      el.innerHTML = `<span>${stop.n === 0 ? 'S' : stop.n}</span>`;
      return new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([stop.lng, stop.lat]);
    };

    map.on('load', () => {
      map.addSource('route', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts } } });
      map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#FFFAF0', 'line-width': 9, 'line-opacity': 0.9 } });
      map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': course.accent, 'line-width': 4.5, 'line-dasharray': [1.6, 1.1] } });
      mkMarker({ ...course.start, n: 0 }).addTo(map);
      course.stops.forEach(s => mkMarker(s).addTo(map));
      fit();
    });
    map.on('idle', () => { mapAlive = true; });
    map.on('error', ev => {
      const msg = String((ev && ev.error && ev.error.message) || '');
      if (/Failed to fetch|NetworkError|Load failed|ERR_|CORS/i.test(msg)) fallback();
    });
    mapTimer = setTimeout(() => { if (!mapAlive) fallback(); }, 14000);

    function fallback() {
      if (!wrap) return;
      const holder = document.createElement('div');
      holder.innerHTML = schematic(course);
      const mapEl = document.getElementById('map');
      destroyMap();
      if (mapEl && mapEl.parentNode) mapEl.replaceWith(holder.firstChild);
      setChip('warn', t('mapUnavailable'));
    }
  }

  /* ---------- views ---------- */
  function topbar() {
    return `<header class="topbar">
      <a class="brand" href="#/" data-act="go" data-view="home">
        <span class="brand-mark"><img src="${IMG.avatar}" alt=""></span>
        <span class="brand-text">
          <span class="brand-title">${h(t('brand'))}</span>
          <span class="brand-sub">${h(t('brandSub'))}</span>
        </span>
      </a>
      <span class="topbar-spacer"></span>
      ${S.unlocked ? `<span class="pass-pill"><span class="dot"></span>${h(t('passOn'))}</span>` : ''}
      <div class="lang-switch" role="group" aria-label="Language">
        <button data-act="lang" data-lang="en" class="${S.lang === 'en' ? 'on' : ''}">EN</button>
        <button data-act="lang" data-lang="ko" class="${S.lang === 'ko' ? 'on' : ''}">한국어</button>
      </div>
    </header>`;
  }

  function nav() {
    const items = [['home', t('navWalks'), ICON.walk], ['pass', t('navPass'), ICON.ticket], ['info', t('navInfo'), ICON.info]];
    return `<nav class="nav">${items.map(([v, label, ico]) => `<button data-act="go" data-view="${v}" class="${S.view === v ? 'on' : ''}"><span class="nav-ico">${ico}</span>${h(label)}</button>`).join('')}</nav>`;
  }

  function courseCard(c) {
    const open = canOpen(c);
    const done = isDone(c);
    const saved = S.saved.includes(c.id);
    const badge = done ? `<span class="badge done">${h(t('done'))}</span>`
      : c.tier === 'free' ? `<span class="badge">${h(t('free'))}</span>`
        : `<span class="badge pass">${ICON.lock}${h(t('pass'))}</span>`;
    return `<article class="card ${open ? '' : 'locked'}" data-act="open" data-id="${c.id}" role="button" tabindex="0" aria-label="${h(L(c.title))}">
      <div class="card-art">
        ${window.baekguScene(c.motif, c.accent, c.id)}
        ${photoLayer(c)}
        ${badge}
        <button class="card-save ${saved ? 'on' : ''}" data-act="save" data-id="${c.id}" aria-label="Save">${saved ? ICON.heartOn : ICON.heart}</button>
      </div>
      <div class="card-body">
        <h3 class="card-title">${h(L(c.title))}</h3>
        <div class="card-ko">${h(S.lang === 'en' ? c.title.ko : c.title.en)} · ${h(L(c.area))}</div>
        <p class="card-sub">${h(L(c.subtitle))}</p>
        <div class="card-meta">
          <span>${ICON.walk}${c.distance_km} km</span>
          <span>${ICON.clock}${c.minutes} min</span>
          <span>${ICON.pin}${c.stops.length} stops</span>
        </div>
        <div class="card-themes">${c.themes.slice(0, 3).map(id => { const th = DATA.themes.find(x => x.id === id); return th ? `<span class="tchip">${h(L(th))}</span>` : ''; }).join('')}</div>
      </div>
    </article>`;
  }

  function filteredCourses() {
    const q = S.q.trim().toLowerCase();
    return COURSES.filter(c => {
      if (S.filter === 'free' && c.tier !== 'free') return false;
      if (S.filter === 'pass' && c.tier !== 'pass') return false;
      if (S.filter === 'saved' && !S.saved.includes(c.id)) return false;
      if (S.filter.indexOf('theme:') === 0 && !c.themes.includes(S.filter.slice(6))) return false;
      if (!q) return true;
      const hay = [c.title.en, c.title.ko, c.subtitle.en, c.subtitle.ko, c.area.en, c.area.ko, c.themes.join(' '),
        c.stops.map(s => s.name.en + ' ' + s.name.ko).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function listHTML() {
    const list = filteredCourses();
    if (!list.length) return `<div class="empty">${h(S.filter === 'saved' ? t('emptySaved') : t('emptySearch'))}</div>`;
    return list.map(courseCard).join('');
  }

  function homeView() {
    const filters = [['all', t('all')], ['free', t('freeOnly')], ['pass', t('passOnly')], ['saved', t('saved')]].concat(DATA.themes.map(th => ['theme:' + th.id, L(th)]));
    return `${topbar()}
      <section class="hero">
        <div class="hero-inner">
          <div class="eyebrow"><i></i>${h(t('eyebrow'))}</div>
          <h1>${t('h1')}</h1>
          <p>${h(t('lead'))}</p>
        </div>
        <div class="hero-dog"><img src="${IMG.hero}" alt="Baekgu the jindo"></div>
        <div class="hero-chips">
          <span class="chip">${h(t('chipWalks'))}</span>
          <span class="chip">${h(t('chipStops'))}</span>
          <span class="chip">${h(t('chipOffline'))}</span>
          <span class="chip">${h(t('chipPrice'))}</span>
        </div>
      </section>
      <div class="section-head"><h2>${h(t('routes'))}</h2><span class="count">14</span></div>
      <div style="position:relative;margin:0 2px 10px">
        <input id="q" value="${h(S.q)}" placeholder="${h(t('search'))}" autocomplete="off"
          style="width:100%;padding:11px 14px;border-radius:14px;border:1px solid var(--line);background:rgba(255,252,245,.8);font-size:13px;color:var(--ink)">
      </div>
      <div class="filters">${filters.map(([f, label]) => `<button class="filter ${S.filter === f ? 'on' : ''}" data-act="filter" data-f="${f}">${h(label)}</button>`).join('')}</div>
      <div class="courses" id="courseList">${listHTML()}</div>
      <div class="section-head"><h2 style="font-size:16px">${h(t('baekguSays'))}</h2></div>
      <div class="intro-card" style="margin-top:0">
        <div style="display:flex;gap:11px;align-items:flex-start">
          <img src="${IMG.avatar}" style="width:40px;height:40px;border-radius:50%;border:1.5px solid rgba(196,85,59,.3);flex:none" alt="">
          <p style="font-size:13px">${h(S.lang === 'ko' ? '지도는 길을 알려 주지만, 걸어야 아는 건 지도에 없어요. 저는 그 사이를 걷습니다.' : 'Maps tell you the way. They never tell you why. That part is mine.')}</p>
        </div>
      </div>`;
  }

  function stat(k, v) { return `<div class="stat"><b>${h(v)}</b><span>${h(t(k))}</span></div>`; }

  function courseView(c) {
    const open = canOpen(c);
    const doneSet = S.progress[c.id] || [];
    const hero = `<section class="course-hero">
      <div class="art">${window.baekguScene(c.motif, c.accent, 'hero-' + c.id, { noDog: true })}</div>
      ${photoLayer(c, 'hero-photo', false)}
      <div class="veil"></div>
      <img class="hero-dog" src="${IMG.dog}" alt="" aria-hidden="true">
      <button class="back-btn" data-act="back" aria-label="Back">${ICON.back}</button>
      <button class="back-btn share-btn" data-act="share" data-id="${c.id}" aria-label="Share">${ICON.share}</button>
      <div class="head">
        <div class="kicker">${h(L(c.area))} · ${c.tier === 'free' ? h(t('free')) : h(t('pass'))} · ${h(L(c.difficulty))}</div>
        <h1>${h(L(c.title))}</h1>
        <div class="ko">${h(S.lang === 'en' ? c.title.ko : c.title.en)} · ${h(L(c.subtitle))}</div>
      </div>
    </section>`;

    if (!open) {
      return `${topbar()}${hero}
        <div class="locked-banner">
          <p><b>${h(t('lockedBanner'))}</b><br>${h(L(c.subtitle))}</p>
          <button class="btn btn-primary" data-act="paywall">${h(t('passCta'))}</button>
          <button class="btn btn-text" data-act="preview">${h(t('passPreview'))}</button>
        </div>`;
    }

    const previewBar = (!S.unlocked && S.preview && c.tier === 'pass')
      ? `<div class="preview-ribbon">${ICON.bulb}<span>${h(t('previewNote'))}</span></div>` : '';

    const stopsHtml = c.stops.map(s => {
      const isDoneStop = doneSet.includes(s.n);
      return `<li class="stop ${isDoneStop ? 'done' : ''}" data-stop="${s.n}">
        <button class="stop-btn" data-act="stop" data-n="${s.n}">
          <span class="stop-num">${isDoneStop ? ICON.check : s.n}</span>
          <span class="stop-main">
            <span class="stop-name"><b>${h(L(s.name))}</b><span class="ko">${h(S.lang === 'en' ? s.name.ko : s.name.en)}</span></span>
            <span class="stop-sub"><i class="kind-dot"></i>${h(L(KINDS[s.kind] || { en: s.kind, ko: s.kind }))} · ${s.stay} min${isDoneStop ? ' · ' + h(t('doneMark')) : ''}</span>
          </span>
          <span class="stop-toggle">${ICON.chev}</span>
        </button>
        <div class="stop-detail">
          <p>${h(L(s.why))}</p>
          <div class="tip-line">${ICON.bulb}<span><b>${h(t('baekguSays').replace(/:$/, ''))}:</b> ${h(L(s.tip))}</span></div>
          <div class="stop-links">
            <a class="mini-btn naver" href="${naverLink(s)}">${h(t('naver'))}</a>
            <a class="mini-btn kakao" href="${kakaoLink(c, s)}">${h(t('kakao'))}</a>
            <a class="mini-btn ghost" href="${appleLink(s)}" rel="noreferrer">${h(t('apple'))}</a>
            <button class="mark-btn" data-act="mark" data-n="${s.n}">${isDoneStop ? h(t('doneMark')) : h(t('markDone'))}</button>
          </div>
        </div>
      </li>`;
    }).join('');

    const walking = S.walk === c.id;
    return `${topbar()}${hero}
      ${previewBar}
      <div class="statbar">
        ${stat('distance', c.distance_km + ' km')}
        ${stat('time', c.minutes + ' min')}
        ${stat('stops', String(c.stops.length))}
      </div>
      <div class="intro-card">
        <p>${h(L(c.intro))}</p>
        <div class="baekgu-line">
          <img src="${IMG.avatar}" alt="">
          <p><b>${h(t('baekguSays'))}</b>${h(L(c.baekgu))}</p>
        </div>
        <div style="margin-top:13px">
          <button class="btn btn-primary" data-act="walk" data-id="${c.id}">${h(walking ? t('stopWalking') : t('startWalking'))}</button>
        </div>
      </div>
      <div class="map-wrap" id="mapWrap">
        <div id="map"></div>
        <div class="map-overlay">
          <div id="mapChips"><span class="map-chip"><span class="dot"></span>${h(t('liveMap'))}</span></div>
          <div class="map-actions">
            <button class="map-btn" data-act="locate" aria-label="${h(t('locate'))}">${ICON.locate}</button>
            <button class="map-btn" data-act="recenter" aria-label="${h(t('recenter'))}">${ICON.compass}</button>
          </div>
        </div>
        <div class="map-credit">© OpenStreetMap · OpenFreeMap</div>
      </div>
      <div class="section-head"><h2>${h(t('route'))}</h2><span class="count">${c.stops.length} stops · ${h(t('tapStop'))}</span></div>
      <ul class="stops">${stopsHtml}</ul>
      <p style="font-size:10.5px;color:var(--ink-3);line-height:1.5;margin:16px 2px 0">${h(S.lang === 'ko' ? '좌표는 v0.1 추정값이며 출시 전에 검수합니다. 영업시간·휴무는 방문 전에 확인하세요.' : 'v0.1 coordinates are curated estimates, verified again before release. Check opening hours before you go.')}</p>`;
  }

  function passView() {
    const paid = COURSES.filter(c => c.tier === 'pass');
    const free = COURSES.filter(c => c.tier === 'free');
    if (S.unlocked) {
      return `${topbar()}
        <h1 class="page-title">${h(t('passTitle'))}</h1>
        <p class="page-lead">${h(t('passLead'))}</p>
        <div class="pass-hero">
          <div class="stamp">BAEKGU · SEOUL · ${h(t('passOn'))}</div>
          <h2>${h(t('passOwned'))}</h2>
          <p>${h(t('passOwnedSub'))}</p>
          <div class="pass-active">${ICON.check}${h(t('passOn'))}</div>
        </div>
        <div class="panel" style="margin-top:14px">
          <h3>${h(t('passIncludes'))}</h3>
          <ul class="list-plain">${paid.map(c => `<li><span>${ICON.check}</span><span><b>${h(L(c.title))}</b> · ${c.stops.length} stops</span></li>`).join('')}</ul>
        </div>
        <div class="panel">
          <h3>${h(t('settings'))}</h3>
          <div class="lang-row"><button class="filter ${S.lang === 'en' ? 'on' : ''}" data-act="lang" data-lang="en">English</button>
          <button class="filter ${S.lang === 'ko' ? 'on' : ''}" data-act="lang" data-lang="ko">한국어</button></div>
        </div>`;
    }
    return `${topbar()}
      <h1 class="page-title">${h(t('passTitle'))}</h1>
      <p class="page-lead">${h(t('passLead'))}</p>
      <div class="pass-hero">
        <div class="stamp">ONE PAYMENT · NO SUBSCRIPTION</div>
        <h2>${h(t('unlockTitle'))}</h2>
        <p>${h(t('unlockLead'))}</p>
        <button class="btn btn-primary" data-act="paywall">${h(t('passCta'))}</button>
        <button class="btn btn-secondary" data-act="preview">${h(S.preview ? t('previewOff') : t('passPreview'))}</button>
      </div>
      <div class="panel" style="margin-top:14px">
        <h3>${h(t('freeIncludes'))} · ${free.length}</h3>
        <ul class="list-plain">${free.map(c => `<li><span>${ICON.check}</span><span><b>${h(L(c.title))}</b> · ${c.distance_km} km · ${c.minutes} min</span></li>`).join('')}</ul>
        <h3 style="margin-top:14px">${h(t('passIncludes'))} · ${paid.length}</h3>
        <ul class="list-plain">${paid.map(c => `<li><span>${ICON.lock}</span><span><b>${h(L(c.title))}</b> · ${c.stops.length} stops</span></li>`).join('')}</ul>
      </div>
      <p class="fineprint">${h(t('unlockNote'))}</p>`;
  }

  function infoView() {
    return `${topbar()}
      <h1 class="page-title">${h(t('infoTitle'))}</h1>
      <div class="panel">
        <h3>${h(t('aboutTitle'))}</h3>
        <p>${h(t('aboutText'))}</p>
      </div>
      <div class="panel">
        <h3>${h(t('privacy'))}</h3>
        <p>${h(t('privacyText'))}</p>
      </div>
      <div class="panel">
        <h3>${h(t('offlinePacks'))}</h3>
        <p>${h(t('offlinePacksText'))}</p>
      </div>
      <div class="panel">
        <h3>${h(t('dataTitle'))}</h3>
        <p>${h(t('dataText'))}</p>
      </div>
      <div class="panel">
        <h3>${h(t('support'))}</h3>
        <p>${h(t('supportText'))}</p>
      </div>
      <div class="panel">
        <h3>${h(t('photoTitle'))}</h3>
        <p style="font-size:12px">${h(t('photoText'))}</p>
        <ul class="photo-credits">${COURSES.map(c => {
          const cr = CREDITS[c.id];
          if (!cr) return '';
          return `<li><b>${h(L(c.title))}</b><span>${h(cr.t)} · ${h(cr.a)} · <a href="${cr.u}" target="_blank" rel="noreferrer">${h(cr.l)}</a></span></li>`;
        }).join('')}</ul>
      </div>
      <div class="panel">
        <div class="kv"><span>${h(t('version'))}</span><b>${h(DATA.meta.version)}</b></div>
        <div class="kv"><span>${h(t('updated'))}</span><b>${h(DATA.meta.updated)}</b></div>
        <div class="kv"><span>${h(t('stopsTotal'))}</span><b>${COURSES.reduce((a, c) => a + c.stops.length, 0)}</b></div>
        <div class="kv"><span>${h(t('price'))}</span><b>$${PASS_PRICE} · 1회</b></div>
        <div class="kv"><span>${h(t('lang'))}</span><b>${S.lang.toUpperCase()}</b></div>
      </div>
      <div class="intro-card" style="text-align:center">
        <img src="${IMG.avatar}" style="width:54px;height:54px;border-radius:50%;margin:0 auto 8px;border:1.5px solid rgba(196,85,59,.3)" alt="">
        <p style="font-style:italic;color:var(--ink-3)">${h(t('credits'))}</p>
      </div>`;
  }

  /* ---------- paywall ---------- */
  function paywallHTML(course) {
    return `<div class="sheet-grip"></div>
      <h3>${h(t('unlockTitle'))}</h3>
      <p class="lead">${course ? h(L(course.subtitle)) : h(t('unlockLead'))}</p>
      <div class="pass-art">
        <div class="seal">${ICON.ticket}</div>
        <div><div class="p-title">${h(t('passTitle'))}</div><div class="p-sub">14 walks · offline</div></div>
        <div class="p-price"><b>$${PASS_PRICE}</b><span>once</span></div>
      </div>
      <ul class="pass-list">${t('unlockList').map(x => `<li>${ICON.check}<span>${h(x)}</span></li>`).join('')}</ul>
      <button class="btn btn-primary" data-act="unlock">${h(t('passCta'))}</button>
      <button class="switch-row" data-act="preview" role="switch" aria-checked="${S.preview}">
        <span>${h(t('passPreview'))}</span>
        <span class="switch ${S.preview ? 'on' : ''}"><i></i></span>
      </button>
      <button class="btn btn-text" data-act="restore">${h(t('passRestore'))}</button>
      <p class="fineprint">${h(t('unlockNote'))}</p>
      ${S.preview ? `<div class="preview-note">${ICON.bulb}<span>${h(t('previewNote'))}</span></div>` : ''}`;
  }

  let sheetOpen = false;
  function openSheet(course) {
    const sheet = $('#sheet');
    sheet.innerHTML = paywallHTML(course);
    sheet.classList.add('show');
    $('#backdrop').classList.add('show');
    document.body.style.overflow = 'hidden';
    sheetOpen = true;
  }
  function closeSheet() {
    const sheet = $('#sheet');
    sheet.classList.remove('show');
    $('#backdrop').classList.remove('show');
    document.body.style.overflow = '';
    sheetOpen = false;
  }

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------- walk bar ---------- */
  function currentStop(c) {
    const done = S.progress[c.id] || [];
    return c.stops.find(s => !done.includes(s.n)) || c.stops[c.stops.length - 1];
  }
  function haversine(a, b) {
    const R = 6371000, rad = x => x * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  function renderWalkbar() {
    const bar = $('#walkbar');
    const c = S.walk ? courseById(S.walk) : null;
    if (!c) { bar.classList.remove('show'); bar.innerHTML = ''; document.body.classList.remove('walking'); return; }
    const s = currentStop(c);
    let dist = '';
    if (S.myPos) {
      const d = haversine(S.myPos, s);
      dist = d < 950 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1)} km`;
    }
    document.body.classList.add('walking');
    bar.innerHTML = `<div class="wb-top"><span>${h(t('nowWalking'))}</span><span style="flex:1"></span><span>${(S.progress[c.id] || []).length}/${c.stops.length}</span></div>
      <div class="wb-main">
        <span class="wb-name">${s.n}. ${h(L(s.name))}</span>
        <span class="wb-dist">${dist ? dist + ' ' + h(t('toNext')) : ''}</span>
        <button class="wb-btn" data-act="next" data-id="${c.id}">${h(t('nextStop'))}</button>
        <button class="wb-btn" data-act="walk" data-id="${c.id}">✕</button>
      </div>`;
    bar.classList.add('show');
  }

  /* ---------- render / routing ---------- */
  function parseHash() {
    const h2 = (location.hash || '#/').replace(/^#\/?/, '');
    const parts = h2.split('/').filter(Boolean);
    if (parts[0] === 'course' && parts[1]) { S.view = 'course'; S.courseId = parts[1]; return; }
    if (parts[0] === 'pass') { S.view = 'pass'; return; }
    if (parts[0] === 'info') { S.view = 'info'; return; }
    S.view = 'home'; S.courseId = null;
  }

  function render() {
    destroyMap();
    let body;
    if (S.view === 'course') {
      const c = courseById(S.courseId);
      if (!c) { location.hash = '#/'; return; }
      body = courseView(c);
      app.innerHTML = `<div class="view">${body}</div>`;
      if (canOpen(c)) {
        setTimeout(() => mountMap(c), 30);
        if (!window.maplibregl) window.addEventListener('load', () => { if (!map) mountMap(c); }, { once: true });
      }
    } else if (S.view === 'pass') {
      app.innerHTML = `<div class="view">${passView()}</div>`;
    } else if (S.view === 'info') {
      app.innerHTML = `<div class="view">${infoView()}</div>`;
    } else {
      app.innerHTML = `<div class="view">${homeView()}</div>`;
    }
    const navEl = document.getElementById('navSlot');
    navEl.innerHTML = nav();
    hydratePhotos();
    const offline = document.getElementById('offlineSlot');
    offline.innerHTML = navigator.onLine === false ? `<div class="offline-strip">${ICON.bulb}<span>${h(t('offline'))}</span></div>` : '';
    renderWalkbar();
    if (S.view === 'home') {
      const q = $('#q');
      if (q && document.activeElement !== q && S.q) q.value = S.q;
    }
  }

  window.addEventListener('hashchange', () => { parseHash(); render(); window.scrollTo({ top: 0 }); });
  window.addEventListener('online', render);
  window.addEventListener('offline', render);

  document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;

    if (act === 'go') {
      ev.preventDefault();
      const v = el.dataset.view;
      const hash = v === 'home' ? '#/' : '#/' + v;
      if (location.hash === hash) render(); else location.hash = hash;
      return;
    }
    if (act === 'lang') { S.lang = el.dataset.lang; store.set('lang', S.lang); render(); return; }
    if (act === 'filter') { S.filter = el.dataset.f; render(); return; }
    if (act === 'open') {
      const c = courseById(el.dataset.id);
      if (!c) return;
      if (!canOpen(c)) { openSheet(c); return; }
      location.hash = '#/course/' + c.id; return;
    }
    if (act === 'save') {
      ev.stopPropagation();
      const id = el.dataset.id;
      const i = S.saved.indexOf(id);
      if (i === -1) { S.saved.push(id); toast(t('toastSaved')); } else { S.saved.splice(i, 1); toast(t('toastUnsaved')); }
      store.set('saved', S.saved);
      render();
      return;
    }
    if (act === 'back') { history.length > 1 ? history.back() : (location.hash = '#/'); return; }
    if (act === 'share') {
      const c = courseById(el.dataset.id);
      const url = location.href;
      if (navigator.share) navigator.share({ title: L(c.title) + " — Baekgu's Seoul Walks", text: L(c.subtitle), url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast(t('toastCopied'))).catch(() => {});
      return;
    }
    if (act === 'stop') {
      const li = el.closest('.stop');
      li.classList.toggle('open');
      return;
    }
    if (act === 'mark') {
      ev.stopPropagation();
      const cid = S.courseId;
      const n = Number(el.dataset.n);
      const list = S.progress[cid] || [];
      const i = list.indexOf(n);
      if (i === -1) list.push(n); else list.splice(i, 1);
      S.progress[cid] = list.sort((a, b) => a - b);
      store.set('progress', S.progress);
      render();
      if (i === -1) toast(t('toastDone'));
      return;
    }
    if (act === 'walk') {
      const id = el.dataset.id;
      if (S.walk === id) { S.walk = null; toast(t('stopWalking')); }
      else { S.walk = id; toast(S.lang === 'ko' ? '지금 걷기 모드예요. 다음 스팟까지 안내할게요.' : 'Walking mode on. Tap next as you arrive.'); }
      store.set('walk', S.walk);
      render();
      if (S.walk) window.scrollTo({ top: Math.max(0, (document.querySelector('.stops') || {}).offsetTop - 80 || 0), behavior: 'smooth' });
      return;
    }
    if (act === 'next') {
      const c = courseById(el.dataset.id);
      const s = currentStop(c);
      const list = S.progress[c.id] || [];
      if (!list.includes(s.n)) list.push(s.n);
      S.progress[c.id] = list.sort((a, b) => a - b);
      store.set('progress', S.progress);
      render();
      return;
    }
    if (act === 'paywall') { openSheet(courseById(S.courseId)); return; }
    if (act === 'unlock') {
      S.unlocked = true; store.set('pass', true);
      closeSheet(); render(); toast(t('toastUnlocked')); return;
    }
    if (act === 'preview') {
      S.preview = !S.preview; store.set('preview', S.preview);
      closeSheet(); render(); toast(S.preview ? t('toastPreview') : t('toastPreviewOff')); return;
    }
    if (act === 'restore') { toast(t('toastRestored')); return; }
    if (act === 'locate') {
      if (!navigator.geolocation) { toast(t('toastGeoDenied')); return; }
      navigator.geolocation.getCurrentPosition(
        p => {
          S.myPos = { lat: p.coords.latitude, lng: p.coords.longitude };
          toast(t('toastGeo'));
          if (map) {
            const el = document.createElement('div');
            el.style.cssText = 'width:16px;height:16px;border-radius:50%;background:#2E5AA8;border:3px solid #fff;box-shadow:0 0 0 6px rgba(46,90,168,.22)';
            new maplibregl.Marker({ element: el }).setLngLat([S.myPos.lng, S.myPos.lat]).addTo(map);
          }
          renderWalkbar();
        },
        () => toast(t('toastGeoDenied')),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
      return;
    }
    if (act === 'recenter') { if (window.__bswRecenter) window.__bswRecenter(); return; }
  });

  document.addEventListener('input', ev => {
    if (ev.target && ev.target.id === 'q') {
      S.q = ev.target.value;
      const list = $('#courseList');
      if (list) { list.innerHTML = listHTML(); hydratePhotos(); }
    }
  });

  document.getElementById('backdrop').addEventListener('click', closeSheet);

  /* ---------- boot ---------- */
  parseHash();
  render();

  /* ---------- service worker (PWA offline shell) ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
