const questions = {
  en: [
    ["Can you collect items on the same day?","Yes, if we have a slot available. We can be there in as little as one hour. Send us photos of your items and your location so we can check the earliest collection time."],
    ["Is furniture dismantling included in the price?", "Yes, your quote covers ordinary furniture dismantling for collection. For built-in wardrobes, fixed furniture or extra work, we’ll assess the job and quote separately."],
    ["Can you collect furniture from a building without a lift?","Yes, as long as there’s a safe route. Tell us your floor, how many flights of stairs there are and any access restrictions. We’ll include the labour in your quote."],
    ["Do you collect usable furniture for free?", "No, we charge for collection even if your furniture can be reused or recycled. To donate it, send photos, measurements and details of any damage to a charity or donation platform. Once the recipient confirms they can take it and agrees on delivery, we can quote for transport. We can also clear anything unsuitable for donation. Both transport and disposal are paid services."],
    ["Can I book moving and furniture disposal together?", "Yes. We’ll move what you’re keeping to your new address and clear the rest from your old place, all in one quote. We can usually do both on the same day, depending on truck space, the addresses, access and availability."],
    ["Can I add items after getting a quote?", "Yes. Send us photos of the extra items before collection so we can update your quote. On the day, our team will check if there’s enough time and space on the truck. We’ll agree on any extra charges with you first."],
    ["When do I pay?", "Pay a 50% deposit to confirm your moving or disposal booking. You pay the remaining 50% when we finish."],
    ["Which payment methods do you accept?", "You can pay by cash, FPS, PayMe, bank transfer, Alipay or credit card. Only credit card payments carry a 4% fee."],
  ],
  zh: [
    ["可以即日上門清走嗎？","可以。視乎車隊檔期，最快 1 小時內上門。傳送物品相片和所在地區給我們，我們會幫你查詢最早的上門時間。"],
    ["拆卸傢俬需要另外收費嗎？", "一般傢俬拆卸已包括在報價內，不用另付費用。入牆衣櫃、固定式傢俬或需要額外工程的項目，我們會另行評估及報價。"],
    ["唐樓沒有升降機，也可以清走傢俬嗎？","可以，只要搬運通道安全就行。告訴我們你住幾樓、要走多少層樓梯，以及大廈有甚麼出入限制，我們會把所需人手和搬運費用計入報價。"],
    ["舊傢俬仍可使用，可以免費清走嗎？", "即使傢俬還能使用或回收，我們也會收取清運費。如希望捐贈，請先把相片、尺寸及損壞情況交給慈善機構或捐贈平台。待對方確認接收和送貨安排後，我們便可為你報搬運費。不適合捐贈的傢俬也可安排清走。搬運及清走傢俬都需要收費。"],
    ["搬屋及棄置傢俬可以一併安排嗎？", "可以。我們會把你想保留的物品搬到新居，再清走舊居餘下的傢俬及雜物，兩項服務一併報價。視乎貨車容量、地址、出入安排及車隊檔期，一般可在同一天完成。"],
    ["報價後可以加多幾件物品嗎？", "可以。上門前傳送新增物品的相片給我們，就可以更新報價。如果當日才加，師傅會先看看時間和貨車空間是否足夠，跟你確認額外收費後才一併清走。"],
    ["何時付款？", "先付 50% 訂金就可以確認搬屋或清運預約。完成後再付餘下的 50%。"],
    ["接受哪些付款方式？", "你可以用現金、轉數快、PayMe、銀行轉帳、支付寶或信用卡付款。只有信用卡付款才另收 4% 手續費。"],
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
      <h2>{zh ? "常見問題" : "Frequently Asked Questions"}</h2>
      {items.map(([question, answer]) => (
        <details name="faq" key={question}>
          <summary>{question}</summary>
          <p>{question === items[3][0] ? answer.split(zh ? /(?<=。)(?=如希望|待對方|搬運及)/ : /(?<=\. )(?=To donate|Once the recipient|Both transport)/).map((part, i) => (
            <span className="donation-line" key={i}>{part}</span>
          )) : zh ? answer.split(/([一-龥]{2,4}。$)/).map((part, i) => i === 1 ? <span key={i} className="whitespace-nowrap">{part}</span> : part) : answer}</p>
          {question === items[3][0] && (
            <p><a href={zh ? "/zh/捐贈電器傢俬/" : "/donation/"}>{zh ? "了解傢俬捐贈及搬運服務" : "Furniture donation and transport"} <span className="home-link-arrow" aria-hidden="true">→</span></a></p>
          )}
        </details>
      ))}
      <p className="cta"><a href={zh ? "/zh/常見問題/" : "/faq/"}>{zh ? "更多常見問題" : "More FAQs"} <span className="home-link-arrow" aria-hidden="true">→</span></a></p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </section>
  );
}
