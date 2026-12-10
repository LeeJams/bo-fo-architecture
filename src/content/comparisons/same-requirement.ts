/**
 * "같은 요구사항을 다른 구조로 보기"
 *
 * 다섯 구조가 모두 **같은 요구사항**을 구현합니다 — 쇼핑몰 주문을 받아
 * 검증하고, 저장하고, 알림을 보냅니다. 언어도 JavaScript 하나로 통일했습니다.
 * 언어가 섞이면 "무엇이 구조의 차이이고 무엇이 문법의 차이인지" 알 수 없기
 * 때문입니다.
 *
 * 코드는 구조가 드러나는 최소한만 남긴 발췌입니다. 오류 처리, 트랜잭션,
 * 로깅이 빠져 있으므로 그대로 쓰면 안 됩니다.
 */

export interface Placement {
  where: string;
  what: string;
}

export interface Variant {
  slug: string;
  label: string;
  /** 이 구조가 이 요구사항을 보는 방식. */
  framing: string;
  placements: Placement[];
  /** 요청이 들어와서 끝날 때까지. */
  entry: string;
  code: string;
  /** 구조가 드러나는 지점을 짚습니다. */
  tell: string;
  /** 알림 수단이 이메일에서 카카오톡으로 바뀌면 어디가 바뀌는가. */
  changeNotify: string;
  /** 알림을 "주문 처리의 일부"가 아니라 "주문 이후의 일"로 만들려면? */
  changeAsync: string;
  strength: string;
  cost: string;
}

export const SAME_REQUIREMENT = {
  title: "같은 요구사항을 다른 구조로 보기",
  requirement:
    "쇼핑몰에서 주문이 들어온다. ① 주문 내용을 검증한다(상품이 존재하고 수량이 1 이상). ② 주문을 저장한다. ③ 고객에게 알림을 보낸다.",
  why:
    "같은 요구사항이라도 구조가 다르면 코드가 놓이는 자리와 변경이 닿는 범위가 달라집니다. 아래 다섯 가지는 전부 이 요구사항을 만족하며, 어느 것도 '틀린' 구현이 아닙니다. 보아야 할 것은 ① 각 조각이 어디에 놓이는가 ② 알림 방식이 바뀔 때 어디를 고치는가입니다.",
  caveat:
    "언어를 JavaScript로 통일한 것은 구조의 차이만 보이게 하기 위해서입니다. 그리고 각 코드는 구조가 드러나는 부분만 남긴 발췌입니다 — 오류 처리, 트랜잭션 경계, 로깅, 입력값 정제가 빠져 있어 그대로 운영에 쓸 수 없습니다.",

  variants: [
    // ─────────────────────────────────────────── 레이어드
    {
      slug: "layered",
      label: "레이어드",
      framing:
        "기술 역할로 나눕니다. 요청을 받는 층, 업무를 처리하는 층, 저장하는 층이 각각 있고 위에서 아래로 흐릅니다.",
      placements: [
        { where: "controllers/orderController.js", what: "HTTP 요청을 받고 응답을 만듭니다." },
        { where: "services/orderService.js", what: "검증하고, 저장을 지시하고, 알림을 보냅니다." },
        { where: "repositories/orderRepository.js", what: "데이터베이스에 씁니다." },
        { where: "services/notificationService.js", what: "메일을 보냅니다." },
      ],
      entry:
        "컨트롤러 → 서비스 → 리포지터리. 알림도 서비스가 직접 부릅니다. 한 줄로 흐르므로 따라가기 가장 쉽습니다.",
      code: `// services/orderService.js
const orderRepository = require('../repositories/orderRepository');
const productRepository = require('../repositories/productRepository');
const notificationService = require('./notificationService');

async function placeOrder(input) {
  // ① 검증 — 업무 규칙이 서비스에 있다
  const product = await productRepository.findById(input.productId);
  if (!product) throw new Error('PRODUCT_NOT_FOUND');
  if (input.quantity < 1) throw new Error('INVALID_QUANTITY');

  // ② 저장
  const order = await orderRepository.save({
    productId: input.productId,
    quantity: input.quantity,
    total: product.price * input.quantity,
    status: 'PLACED',
  });

  // ③ 알림 — 서비스가 알림 수단을 직접 안다
  await notificationService.sendOrderPlacedEmail(order);

  return order;
}

module.exports = { placeOrder };`,
      tell:
        "서비스가 리포지터리와 알림 모듈을 직접 `require` 합니다. 즉 업무 코드가 저장 기술과 알림 수단의 존재를 압니다. 이것이 레이어드의 특징이고, 동시에 다른 네 구조가 각자의 방식으로 바꾸려는 지점입니다.",
      changeNotify:
        "`notificationService` 안을 고칩니다. 함수 이름이 `sendOrderPlacedEmail`이라면 이름도 바꾸게 되고, 그러면 `orderService`도 함께 바뀝니다. 이름에 수단이 들어가 있는 것이 생각보다 자주 문제를 만듭니다.",
      changeAsync:
        "`await`를 떼고 큐에 넣도록 바꿉니다. 다만 `orderService`가 여전히 '알림을 보내야 한다'는 사실을 알고 있어서, 나중에 할 일이 늘면 이 함수가 계속 길어집니다.",
      strength:
        "읽기 쉽습니다. 한 파일에서 전체 흐름이 보이고, 새 팀원에게 설명할 것이 거의 없습니다.",
      cost:
        "업무 코드가 기술에 묶입니다. 알림 수단이나 저장 기술이 바뀌면 서비스까지 영향이 번질 수 있고, 테스트에 실제 구현이 필요합니다.",
    },

    // ─────────────────────────────────────────── 헥사고날
    {
      slug: "hexagonal",
      label: "헥사고날",
      framing:
        "안과 밖으로 나눕니다. 업무 코드가 필요한 것을 포트(인터페이스)로 선언하고, 바깥의 어댑터가 그것을 구현합니다.",
      placements: [
        { where: "application/placeOrder.js", what: "업무 흐름. 포트만 알고 구현은 모릅니다." },
        { where: "application/ports.js", what: "필요한 것의 모양 — 저장, 상품 조회, 알림." },
        { where: "adapters/out/postgresOrderStore.js", what: "저장 포트의 구현." },
        { where: "adapters/out/emailNotifier.js", what: "알림 포트의 구현." },
        { where: "adapters/in/httpRoutes.js", what: "HTTP를 받아 유스케이스를 부릅니다." },
        { where: "main.js", what: "조립 — 어떤 구현을 끼울지 정하는 유일한 자리." },
      ],
      entry:
        "인바운드 어댑터(HTTP) → 유스케이스 → 아웃바운드 포트 → 어댑터. 실제 구현은 조립 시점에 주입됩니다.",
      code: `// application/placeOrder.js
// 바깥을 전혀 require 하지 않는다. 필요한 것은 인자로 받는다.
function createPlaceOrder({ orderStore, productCatalog, notifier }) {
  return async function placeOrder(input) {
    // ① 검증
    const product = await productCatalog.findById(input.productId);
    if (!product) throw new Error('PRODUCT_NOT_FOUND');
    if (input.quantity < 1) throw new Error('INVALID_QUANTITY');

    // ② 저장 — "어디에" 저장하는지 모른다
    const order = await orderStore.save({
      productId: input.productId,
      quantity: input.quantity,
      total: product.price * input.quantity,
      status: 'PLACED',
    });

    // ③ 알림 — "무엇으로" 보내는지 모른다.
    //    메일인지 문자인지 카카오톡인지 이 파일은 알 수 없다.
    await notifier.orderPlaced(order);

    return order;
  };
}

module.exports = { createPlaceOrder };

// ── main.js : 조립은 한곳에서만 일어난다 ──────────────────
const placeOrder = createPlaceOrder({
  orderStore: require('./adapters/out/postgresOrderStore'),
  productCatalog: require('./adapters/out/postgresProductCatalog'),
  notifier: require('./adapters/out/emailNotifier'),
});`,
      tell:
        "유스케이스 파일에 `require`가 한 줄도 없습니다. 필요한 것을 전부 인자로 받습니다. 그래서 테스트에서는 메모리 구현을 넣어 데이터베이스 없이 업무 규칙만 돌릴 수 있고, 운영에서는 실제 구현을 넣습니다. 바뀌는 것은 `main.js` 한 줄뿐입니다.",
      changeNotify:
        "`kakaoNotifier.js`를 새로 만들고 `main.js`에서 바꿔 끼웁니다. `placeOrder.js`는 열어 보지도 않습니다. 포트 이름이 `orderPlaced`라 수단이 들어 있지 않은 것도 의도적입니다.",
      changeAsync:
        "`notifier` 포트를 구현하는 어댑터가 큐에 넣도록 바꾸면 됩니다. 유스케이스는 그대로입니다 — 다만 '알림을 보낸다'는 책임이 여전히 이 유스케이스에 있다는 점은 변하지 않습니다.",
      strength:
        "기술 교체가 조립 지점 한 줄입니다. 업무 규칙을 빠르게 테스트할 수 있습니다.",
      cost:
        "파일과 간접 참조가 늘어납니다. 구현이 하나뿐이고 바뀔 일이 없다면 그 비용만 남습니다.",
    },

    // ─────────────────────────────────────────── 클린
    {
      slug: "clean",
      label: "클린",
      framing:
        "같은 의존 규칙을 쓰되, '유스케이스'를 명시적인 단위로 세웁니다. 안쪽 원은 바깥 원의 이름을 전혀 모릅니다.",
      placements: [
        { where: "entities/order.js", what: "주문 자체의 규칙. 가장 안쪽." },
        { where: "usecases/placeOrder.js", what: "이 한 가지 일의 흐름." },
        { where: "usecases/boundaries.js", what: "유스케이스가 바깥에 요구하는 것의 모양." },
        { where: "interface-adapters/orderController.js", what: "HTTP를 유스케이스 입력으로 번역." },
        { where: "frameworks/db, frameworks/mail", what: "가장 바깥. 기술 그 자체." },
      ],
      entry:
        "컨트롤러가 HTTP를 '입력 모델'로 바꿔 유스케이스에 넘기고, 유스케이스는 '출력 모델'을 돌려줍니다. 바깥 세계의 형식이 안쪽으로 들어오지 않습니다.",
      code: `// entities/order.js — 가장 안쪽. 아무것도 모른다.
function createOrder({ productId, quantity, unitPrice }) {
  if (quantity < 1) throw new Error('INVALID_QUANTITY');
  return Object.freeze({
    productId,
    quantity,
    total: unitPrice * quantity,
    status: 'PLACED',
  });
}

// usecases/placeOrder.js
function makePlaceOrder({ orderGateway, productGateway, notificationGateway }) {
  return async function placeOrder(request) {
    // ① 검증 — 존재 여부는 유스케이스가, 수량 규칙은 엔티티가 본다
    const product = await productGateway.findById(request.productId);
    if (!product) {
      return { ok: false, reason: 'PRODUCT_NOT_FOUND' };   // 출력 모델
    }

    const order = createOrder({
      productId: request.productId,
      quantity: request.quantity,
      unitPrice: product.price,
    });

    // ② 저장
    const saved = await orderGateway.add(order);

    // ③ 알림
    await notificationGateway.orderPlaced(saved);

    // HTTP 상태 코드를 돌려주지 않는다.
    // 그것은 바깥쪽의 관심사이고, 안쪽은 바깥을 몰라야 한다.
    return { ok: true, orderId: saved.id };
  };
}`,
      tell:
        "유스케이스가 HTTP 상태 코드를 모릅니다. `{ ok: false, reason }`을 돌려주고, 그것을 404로 바꿀지 400으로 바꿀지는 바깥의 컨트롤러가 정합니다. 헥사고날과 구조가 거의 같지만, 입출력 모델을 명시적으로 두어 '바깥의 형식이 안으로 들어오지 않는다'를 더 강하게 지킵니다.",
      changeNotify:
        "헥사고날과 같습니다 — 게이트웨이 구현을 바꿔 끼웁니다. 유스케이스와 엔티티는 그대로입니다.",
      changeAsync:
        "게이트웨이 구현이 큐에 넣게 합니다. 다만 '알림이 주문 처리의 일부인가'라는 질문은 남습니다 — 이 구조에서는 유스케이스가 알림을 자기 책임으로 보고 있습니다.",
      strength:
        "바깥 세계의 형식(HTTP, DB 스키마)이 안쪽으로 새어 들지 않습니다. 의존 위반을 찾기도 가장 쉽습니다.",
      cost:
        "번역 코드가 늘어납니다. 같은 데이터를 입력 모델·엔티티·출력 모델로 세 번 옮기게 되고, 단순 CRUD에서는 그 비용이 두드러집니다.",
    },

    // ─────────────────────────────────────────── 수직 슬라이스
    {
      slug: "vertical-slice",
      label: "수직 슬라이스",
      framing:
        "기능으로 나눕니다. '주문하기'에 필요한 모든 것이 한 폴더에 들어갑니다 — 요청 모양, 검증, 저장, 알림.",
      placements: [
        { where: "features/place-order/handler.js", what: "이 기능의 전부." },
        { where: "features/place-order/validate.js", what: "이 기능만의 검증." },
        { where: "features/cancel-order/", what: "다른 기능. 이 폴더를 열 일이 없습니다." },
        { where: "shared/domain/order.js", what: "어긋나면 업무가 틀리는 규칙만 공유합니다." },
      ],
      entry:
        "라우트가 기능 핸들러를 바로 부릅니다. 공통 서비스 층을 거치지 않습니다.",
      code: `// features/place-order/handler.js
// 이 기능에 필요한 것이 전부 이 폴더 안에 있다.
const { db } = require('../../shared/db');
const { assertPlaceable } = require('../../shared/domain/order');
const { validate } = require('./validate');

async function handle(input) {
  // ① 검증 — 이 기능만의 입력 규칙은 바로 옆 파일에 있다
  validate(input);

  const product = await db.one(
    'SELECT id, price FROM products WHERE id = $1', [input.productId]);
  if (!product) throw new Error('PRODUCT_NOT_FOUND');

  // 어긋나면 업무가 틀리는 규칙만 공유한다.
  // 나머지 중복은 받아들인다.
  assertPlaceable({ quantity: input.quantity });

  // ② 저장 — 이 기능에 맞는 SQL을 직접 쓴다.
  //    다른 기능은 ORM을 써도 된다. 슬라이스마다 다르게 가도 괜찮다.
  const order = await db.one(
    \`INSERT INTO orders (product_id, quantity, total, status)
     VALUES ($1, $2, $3, 'PLACED') RETURNING *\`,
    [input.productId, input.quantity, product.price * input.quantity]);

  // ③ 알림
  await require('../../shared/notifier').orderPlaced(order);

  return order;
}

module.exports = { handle };`,
      tell:
        "이 기능을 고치려고 다른 폴더를 열 일이 없습니다. 그리고 이 기능만 SQL을 직접 쓰고 다른 기능은 ORM을 쓰는 것이 자연스럽습니다 — 공통 추상화에 예외를 넣지 않아도 됩니다. 대신 `cancel-order`에도 비슷한 조회 코드가 생기는데, 그 중복을 받아들이는 것이 이 구조의 전제입니다.",
      changeNotify:
        "`shared/notifier`를 고치거나, 이 기능만 다른 수단을 쓰고 싶다면 이 폴더 안에서 직접 부릅니다. 기능별로 다른 선택을 할 수 있다는 것이 장점이자, 일관성이 흐려지는 원인입니다.",
      changeAsync:
        "이 핸들러에서 큐에 넣도록 바꿉니다. 다른 기능은 영향을 받지 않습니다. 다만 '주문 후 할 일'이 늘면 이 핸들러가 길어지고, 그때가 이벤트를 고려할 시점입니다.",
      strength:
        "변경 범위가 폴더와 일치합니다. 기능을 지울 때 폴더를 지우면 되고, 기능마다 다른 방식을 쓸 수 있습니다.",
      cost:
        "중복이 생깁니다. 무엇을 공유하고 무엇을 복사할지 팀 규칙이 없으면, 어긋나면 안 되는 규칙까지 복사됩니다.",
    },

    // ─────────────────────────────────────────── 이벤트 기반
    {
      slug: "event-driven",
      label: "이벤트 기반",
      framing:
        "'주문을 받는 일'과 '주문 이후에 할 일'을 나눕니다. 주문을 저장한 쪽은 사실을 알릴 뿐, 누가 무엇을 하는지 모릅니다.",
      placements: [
        { where: "order/placeOrder.js", what: "검증하고 저장하고 사실을 알립니다. 알림을 모릅니다." },
        { where: "notification/onOrderPlaced.js", what: "그 사실을 듣고 알림을 보냅니다." },
        { where: "statistics/onOrderPlaced.js", what: "같은 사실을 듣고 통계를 쌓습니다." },
        { where: "shared/eventBus.js", what: "사실을 전달합니다." },
      ],
      entry:
        "주문 처리는 저장까지로 끝나고 응답이 나갑니다. 알림은 그 뒤에 따로 일어납니다.",
      code: `// order/placeOrder.js
const { eventBus } = require('../shared/eventBus');

async function placeOrder(input, { orderStore, productCatalog }) {
  // ① 검증
  const product = await productCatalog.findById(input.productId);
  if (!product) throw new Error('PRODUCT_NOT_FOUND');
  if (input.quantity < 1) throw new Error('INVALID_QUANTITY');

  // ② 저장
  const order = await orderStore.save({ /* ... */ });

  // ③ 사실을 알린다. "알림을 보내라"가 아니라 "주문이 생성되었다".
  //    이 파일에는 '알림'이라는 단어가 없다.
  //    누가 듣는지, 몇 명이 듣는지 모르고, 알 필요도 없다.
  await eventBus.publish({
    type: 'OrderPlaced',
    orderId: order.id,
    customerId: order.customerId,
    occurredAt: new Date().toISOString(),
  });

  return order;   // 알림을 기다리지 않고 응답한다
}

// ── notification/onOrderPlaced.js : 듣는 쪽 ───────────────
eventBus.subscribe('OrderPlaced', async (event) => {
  // 같은 이벤트가 두 번 올 수 있다. 멱등해야 한다.
  if (await alreadySent(event.orderId)) return;
  await notifier.send(event.customerId, '주문이 접수되었습니다');
  await markSent(event.orderId);
});`,
      tell:
        "`placeOrder.js`에 '알림'이라는 단어가 없습니다. 통계를 추가하려면 구독자 파일을 하나 더 만들 뿐, 이 파일은 열지 않습니다. 대신 '주문 후 무슨 일이 일어나는가'를 코드 어디에서도 알 수 없게 됩니다 — 구독자 목록을 따로 모아 보지 않으면 아무도 전체 흐름을 모릅니다.",
      changeNotify:
        "`notification/onOrderPlaced.js` 안을 고칩니다. 주문 쪽은 전혀 모릅니다. 다섯 구조 중 주문 코드로부터 가장 멀리 떨어진 변경입니다.",
      changeAsync:
        "이미 그렇게 되어 있습니다. 이 구조의 출발점이 '알림은 주문 처리의 일부가 아니다'라는 판단입니다. 대신 알림 실패가 사용자에게 보이지 않으므로, 실패를 감지하는 장치가 반드시 필요합니다.",
      strength:
        "주문 후 할 일이 늘어도 주문 코드가 바뀌지 않습니다. 알림이 느리거나 실패해도 주문은 성공합니다.",
      cost:
        "전체 흐름이 코드에 없습니다. 중복 전달과 순서 미보장을 다뤄야 하고, '알림이 안 갔다'는 문의가 왔을 때 추적이 훨씬 어렵습니다.",
    },
  ] satisfies Variant[],

  /** 다섯을 한 줄로 요약하는 질문. */
  closing: [
    {
      question: "'알림 수단이 바뀐다'는 변경에 가장 강한 구조는?",
      answer:
        "헥사고날·클린(조립 한 줄)과 이벤트 기반(주문 코드와 무관)입니다. 다만 이유가 다릅니다 — 앞의 둘은 '알림을 보내는 방법'을 밖으로 뺀 것이고, 이벤트 기반은 '알림을 보낸다는 책임' 자체를 주문 코드에서 뺀 것입니다.",
    },
    {
      question: "'주문 후 할 일이 계속 늘어난다'는 변경에 가장 강한 구조는?",
      answer:
        "이벤트 기반입니다. 나머지 넷은 모두 주문 흐름 안에 '할 일'이 나열되므로, 늘어날수록 그 함수가 길어집니다. 다만 이벤트 기반은 그 대가로 전체 흐름을 잃습니다.",
    },
    {
      question: "'이 기능 하나만 다르게 구현하고 싶다'에 가장 강한 구조는?",
      answer:
        "수직 슬라이스입니다. 공통 추상화를 함께 쓰지 않으므로 기능마다 다른 선택을 할 수 있습니다. 레이어드·헥사고날·클린에서는 공통 인터페이스에 예외를 넣게 됩니다.",
    },
    {
      question: "그래서 어느 것을 써야 합니까?",
      answer:
        "앞으로 어떤 변경이 올지에 따라 다릅니다. 변경이 거의 없다면 레이어드가 가장 싸고, 외부 연동이 늘면 헥사고날이, 기능 수가 늘면 수직 슬라이스가, 주문 후 할 일이 늘면 이벤트 기반이 유리합니다. 그리고 이들은 섞입니다 — 헥사고날로 짠 코드가 이벤트를 발행할 수 있고, 수직 슬라이스 안에서 포트를 쓸 수도 있습니다. 하나를 고르고 나머지를 버리는 문제가 아닙니다.",
    },
  ],
};
