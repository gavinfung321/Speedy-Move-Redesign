const questions = {
  en: [
    ["Do I need to move furniture outside?", "You can leave it in the room. Our crew can dismantle and carry out the pieces included in your quote."],
    ["Can I add items after getting a quote?", "Send us photos of the extra items before collection. We’ll check truck space and confirm any price change with you."],
    ["How do I show which items I’m keeping?", "Before a clearance, label the pieces you’re keeping or group smaller belongings together. When the crew arrives, point them out before work starts."],
    ["How do I change or cancel my booking?", "WhatsApp or call +852 9847 7838 with your booking date and address. We reply to enquiries 24/7. If you’d like to reschedule, we’ll check available collection times."],
    ["Which payment methods do you accept?", "We accept PayMe, FPS, Alipay, credit cards and bank transfers. If you’d like to use another electronic payment method, ask us when booking."],
  ],
  zh: [
    ["要先把傢俬搬到門外嗎？", "您可以把傢俬留在房內。師傅會按報價議定的範圍拆件及搬走。"],
    ["報價後可以加收其他物品嗎？", "請在上門前傳送新增物品的相片。我們會確認貨車是否有足夠空間，並告知您收費有沒有變動。"],
    ["清場時，如何標示要保留的物品？", "您可在要保留的傢俬貼上標記，並把細件物品集中放好。師傅到場後，請在清場前指出哪些物品要留下。"],
    ["如何更改或取消預約？", "請透過 WhatsApp 或致電 +852 9847 7838，告知我們預約日期及地址。我們全天候回覆查詢。如需改期，我們會與您確認可安排的上門時段。"],
    ["可以用甚麼方式付款？", "我們接受 PayMe、轉數快、支付寶、信用卡及銀行轉帳。如想使用其他電子付款方式，請在預約時向我們查詢。"],
  ],
};

export function HomepageFaq({ zh, className }: { zh: boolean; className: string }) {
  const items = questions[zh ? "zh" : "en"];
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  return (
    <section className={zh ? className + " faq-zh" : className} data-shared="faq">
      <h2>{zh ? "上門清走常見問題" : "Collection FAQs"}</h2>
      {items.map(([question, answer]) => (
        <details name="faq" key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
      <p className="cta"><a href="/faq/" hrefLang="en">{zh ? "更多常見問題（英文）" : "More FAQs"}</a></p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </section>
  );
}
