import Link from "next/link";

export default function HomePage() {
  return (
    <div className="homeStack">
      <section className="hero homeHero">
        <div className="heroCopy"><span className="eyebrow">AI RETURN TASK COACH</span><h1>반품이 끝날 때까지,<br />AI가 다음 행동을 알려드립니다.</h1><p>설문에 답하면 반품 가능성을 추정하고, 필요한 옵션만 결제해 맞춤 시나리오와 실시간 답변 코치를 이용하세요.</p><div className="row"><Link href="/tasks/new" className="button large">무료 가능성 진단 시작</Link><Link href="/dashboard" className="button secondary large">내 태스크 보기</Link></div><div className="trustRow"><span>✓ Google 로그인</span><span>✓ Polar 안전 결제</span><span>✓ 모바일 반응형</span></div></div>
        <div className="heroMock"><div className="mockHeader"><span></span><span></span><span></span></div><div className="mockTask"><small>나이키 운동화 반품</small><div className="mockScore"><b>78%</b><span>반품 가능성 높음</span></div><div className="mockLine active">1. 판매자에게 반품 요청</div><div className="mockLine">2. 거절 근거 확인</div><div className="mockLine">3. 반송 및 환불 확인</div></div></div>
      </section>

      <section className="featureGrid four"><article className="panel"><b className="featureNumber">01</b><h2>설문형 AI 진단</h2><p>구매일, 상품 상태, 반품 사유와 증거를 질문해 누락 없이 정리합니다.</p></article><article className="panel"><b className="featureNumber">02</b><h2>추정 가능성 점수</h2><p>AI가 임의로 숫자를 만들지 않고 규칙 기반 점수와 근거를 함께 보여줍니다.</p></article><article className="panel"><b className="featureNumber">03</b><h2>필요한 옵션만 결제</h2><p>시나리오, 실시간 답변 코치, 끝까지 패키지 중 상황에 맞게 선택합니다.</p></article><article className="panel"><b className="featureNumber">04</b><h2>태스크 진행 관리</h2><p>판매자 연락, 승인, 반송, 환불 대기와 완료까지 단계별로 관리합니다.</p></article></section>

      <section className="panel whyNoVoice"><div><span className="eyebrow">MVP DECISION</span><h2>음성 인식 없이 먼저 검증합니다.</h2></div><p>초기 핵심 가치는 통화 자동 녹음이 아니라 ‘정확한 진단과 다음 답변’입니다. 사용자는 판매자가 한 말을 짧게 입력하거나 상황 버튼을 눌러 바로 답변을 받을 수 있습니다. 음성 인식은 같은 스마트폰의 통화·마이크 제약, 개인정보 처리, 소음 환경과 비용을 검증한 뒤 업데이트로 추가합니다.</p></section>
    </div>
  );
}
