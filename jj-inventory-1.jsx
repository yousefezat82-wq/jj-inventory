import { useState, useEffect } from "react";

// ─── TRANSLATIONS ───────────────────────────────────────────────────────────
const T = {
  en: {
    appSubtitle: "Inventory Management",
    totalItems: "Total Items", urgentItems: "Urgent", totalQty: "Order Qty",
    addItem: "+ Add Item", printOrder: "🖨 Print Order", checklist: "✓ Checklist",
    reminders: "🔔 Reminders", back: "← Back",
    itemName: "Item Name *", category: "Category", unit: "Unit",
    currentStock: "Current Stock", minRequired: "Min Required", orderQty: "Order Qty",
    priority: "Priority", urgent: "Urgent", medium: "Medium", normal: "Normal",
    save: "Save", cancel: "Cancel", delete: "Delete",
    filterAll: "All", filterCat: "Category", filterPri: "Priority",
    ordered: "Ordered", pending: "Pending", checkAll: "Check All", uncheckAll: "Uncheck All",
    orderPreview: "Order Sheet", orderDate: "Date", totalOrdered: "Total Items to Order",
    print: "Print", close: "Close",
    reminderTitle: "Order Reminders", reminderDesc: "Get notified to place your inventory orders",
    weekly: "Weekly Reminder", biWeekly: "Bi-Weekly Reminder",
    weeklyDesc: "Once a week", biWeeklyDesc: "Twice a week",
    selectDay: "Select Day", selectTime: "Time", enableReminder: "Enable",
    days: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],
    reminderSet: "✅ Reminder saved!", notifGranted: "Notifications enabled!",
    notifDenied: "Please allow notifications in browser settings.",
    notifUnsupported: "Notifications not supported on this browser.",
    stockLabel: "Stock", noItems: "No items found",
    urgentBadge: "urgent items need ordering",
    orderList: "Order List",
  },
  ar: {
    appSubtitle: "إدارة المخزون",
    totalItems: "الأصناف", urgentItems: "عاجل", totalQty: "كمية الطلب",
    addItem: "+ إضافة صنف", printOrder: "🖨 طباعة", checklist: "✓ قائمة التحقق",
    reminders: "🔔 التذكيرات", back: "رجوع →",
    itemName: "اسم الصنف *", category: "الفئة", unit: "الوحدة",
    currentStock: "المخزون الحالي", minRequired: "الحد الأدنى", orderQty: "كمية الطلب",
    priority: "الأولوية", urgent: "عاجل", medium: "متوسط", normal: "عادي",
    save: "حفظ", cancel: "إلغاء", delete: "حذف",
    filterAll: "الكل", filterCat: "الفئة", filterPri: "الأولوية",
    ordered: "تم الطلب", pending: "معلق", checkAll: "تحديد الكل", uncheckAll: "إلغاء الكل",
    orderPreview: "لائحة الطلبية", orderDate: "التاريخ", totalOrdered: "إجمالي الأصناف",
    print: "طباعة", close: "إغلاق",
    reminderTitle: "تذكيرات الطلبية", reminderDesc: "احصل على تنبيه لإعداد طلبية المخزون",
    weekly: "تذكير أسبوعي", biWeekly: "تذكير نصف أسبوعي",
    weeklyDesc: "مرة في الأسبوع", biWeeklyDesc: "مرتين في الأسبوع",
    selectDay: "اختر اليوم", selectTime: "الوقت", enableReminder: "تفعيل",
    days: ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],
    reminderSet: "✅ تم حفظ التذكير!", notifGranted: "تم تفعيل الإشعارات!",
    notifDenied: "يرجى السماح بالإشعارات من إعدادات المتصفح.",
    notifUnsupported: "الإشعارات غير مدعومة في هذا المتصفح.",
    stockLabel: "المخزون", noItems: "لا توجد أصناف",
    urgentBadge: "أصناف عاجلة للطلب",
    orderList: "قائمة الطلب",
  }
};

const CATS = {
  en: ["🥩 Meat & Protein","🥦 Vegetables & Fruits","🧀 Dairy","🌾 Grains & Legumes","🫙 Spices & Condiments","🧴 Cleaning Supplies","📦 Other"],
  ar: ["🥩 لحوم وبروتين","🥦 خضروات وفواكه","🧀 ألبان وأجبان","🌾 حبوب وبقوليات","🫙 بهارات وتوابل","🧴 مواد تنظيف","📦 مستلزمات أخرى"]
};

const UNITS = {
  en: ["kg","g","L","ml","box","bag","piece","carton","bottle"],
  ar: ["كيلو","غرام","لتر","مل","علبة","كيس","حبة","كرتون","زجاجة"]
};

const PRIO_KEYS = { urgent: "#e94560", medium: "#FF8C00", normal: "#2E8B57" };

const INIT_ITEMS = (lang) => [
  { id:1, name: lang==="en"?"Fresh Chicken":"دجاج طازج",    cat:0, unit:0, stock:5,  min:20, qty:15, prio:"urgent",  checked:false },
  { id:2, name: lang==="en"?"Tomatoes":"طماطم",             cat:1, unit:0, stock:8,  min:15, qty:10, prio:"medium",  checked:false },
  { id:3, name: lang==="en"?"Mozzarella":"جبن موزاريلا",    cat:2, unit:0, stock:2,  min:10, qty:8,  prio:"urgent",  checked:false },
  { id:4, name: lang==="en"?"Olive Oil":"زيت زيتون",        cat:4, unit:2, stock:4,  min:10, qty:6,  prio:"medium",  checked:false },
  { id:5, name: lang==="en"?"Basmati Rice":"أرز بسمتي",     cat:3, unit:0, stock:10, min:25, qty:20, prio:"normal",  checked:false },
];

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState("en");
  const [items, setItems] = useState(INIT_ITEMS("en"));
  const [view, setView] = useState("main"); // main | checklist | reminders | preview | addform
  const [filterCat, setFilterCat] = useState(-1);
  const [filterPri, setFilterPri] = useState("all");
  const [nextId, setNextId] = useState(6);
  const [notifStatus, setNotifStatus] = useState("idle"); // idle | granted | denied | unsupported
  const [reminderMsg, setReminderMsg] = useState("");

  const [weeklyReminder, setWeeklyReminder] = useState({ enabled: false, day: 1, time: "09:00" });
  const [biReminder1, setBiReminder1]       = useState({ enabled: false, day: 1, time: "09:00" });
  const [biReminder2, setBiReminder2]       = useState({ enabled: false, day: 4, time: "09:00" });

  const [newItem, setNewItem] = useState({ name:"", cat:0, unit:0, stock:0, min:0, qty:0, prio:"normal" });

  const t = T[lang];
  const isRTL = lang === "ar";
  const cats = CATS[lang];
  const units = UNITS[lang];

  // keep items synced when lang switches (just categories/units display – names stay)
  const filtered = items.filter(i =>
    (filterCat === -1 || i.cat === filterCat) &&
    (filterPri === "all" || i.prio === filterPri)
  );

  const urgentCount = items.filter(i => i.prio === "urgent").length;
  const checkedCount = items.filter(i => i.checked).length;

  const today = new Date().toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", {
    weekday:"long", year:"numeric", month:"long", day:"numeric"
  });

  // ── handlers
  const addItem = () => {
    if (!newItem.name.trim()) return;
    setItems([...items, { ...newItem, id: nextId, checked: false }]);
    setNextId(nextId + 1);
    setNewItem({ name:"", cat:0, unit:0, stock:0, min:0, qty:0, prio:"normal" });
    setView("main");
  };

  const deleteItem = (id) => setItems(items.filter(i => i.id !== id));
  const toggleCheck = (id) => setItems(items.map(i => i.id===id ? {...i, checked:!i.checked} : i));
  const checkAll   = () => setItems(items.map(i => ({...i, checked:true})));
  const uncheckAll = () => setItems(items.map(i => ({...i, checked:false})));
  const updateQty  = (id, v) => setItems(items.map(i => i.id===id ? {...i, qty: Math.max(0,parseInt(v)||0)} : i));

  const requestNotif = async () => {
    if (!("Notification" in window)) { setNotifStatus("unsupported"); return; }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm === "granted" ? "granted" : "denied");
  };

  const saveReminders = () => {
    setReminderMsg(t.reminderSet);
    setTimeout(() => setReminderMsg(""), 3000);
    // In a real PWA this would register a service worker schedule
  };

  // ── styles helpers
  const S = {
    page: {
      minHeight:"100vh", maxWidth:"430px", margin:"0 auto",
      background:"#0d1117",
      fontFamily: isRTL ? "'Tajawal','Cairo',sans-serif" : "'DM Sans','Segoe UI',sans-serif",
      color:"#e6edf3", direction: isRTL ? "rtl" : "ltr",
      paddingBottom:"80px", position:"relative", overflow:"hidden"
    },
    header: {
      background:"linear-gradient(135deg,#161b22,#21262d)",
      borderBottom:"1px solid #30363d",
      padding:"16px 20px 12px",
    },
    card: {
      background:"#161b22", borderRadius:"12px",
      border:"1px solid #30363d", padding:"16px",
      marginBottom:"10px"
    },
    btn: (bg="#e94560",full=false) => ({
      background:bg, border:"none", color:"#fff",
      borderRadius:"10px", padding: full ? "14px" : "10px 18px",
      fontSize:"14px", fontWeight:"700", cursor:"pointer",
      width: full ? "100%" : "auto",
      fontFamily:"inherit"
    }),
    ghostBtn: {
      background:"rgba(255,255,255,0.06)", border:"1px solid #30363d",
      color:"#e6edf3", borderRadius:"10px", padding:"10px 16px",
      fontSize:"13px", fontWeight:"600", cursor:"pointer", fontFamily:"inherit"
    },
    input: {
      background:"#0d1117", border:"1px solid #30363d", color:"#e6edf3",
      borderRadius:"10px", padding:"12px 14px", fontSize:"14px",
      outline:"none", width:"100%", fontFamily:"inherit", boxSizing:"border-box"
    },
    pill: (color) => ({
      background: color+"22", color, border:`1px solid ${color}55`,
      borderRadius:"20px", padding:"2px 10px", fontSize:"11px", fontWeight:"700"
    }),
    tab: (active) => ({
      flex:1, padding:"10px 0", border:"none",
      background: active ? "#e94560" : "transparent",
      color: active ? "#fff" : "#8b949e",
      borderRadius:"8px", fontSize:"13px", fontWeight:"700",
      cursor:"pointer", transition:"all 0.2s", fontFamily:"inherit"
    }),
  };

  // ── VIEWS
  if (view === "addform") return (
    <div style={S.page}>
      <div style={{...S.header, display:"flex", alignItems:"center", gap:"12px"}}>
        <button style={S.ghostBtn} onClick={() => setView("main")}>{t.back}</button>
        <span style={{fontWeight:"800", fontSize:"16px"}}>{t.addItem}</span>
      </div>
      <div style={{padding:"16px"}}>
        <div style={S.card}>
          {[
            { label: t.itemName, el: <input style={S.input} value={newItem.name} onChange={e=>setNewItem({...newItem,name:e.target.value})} placeholder={t.itemName}/> },
            { label: t.category, el: <select style={S.input} value={newItem.cat} onChange={e=>setNewItem({...newItem,cat:+e.target.value})}>{cats.map((c,i)=><option key={i} value={i}>{c}</option>)}</select> },
            { label: t.unit,     el: <select style={S.input} value={newItem.unit} onChange={e=>setNewItem({...newItem,unit:+e.target.value})}>{units.map((u,i)=><option key={i} value={i}>{u}</option>)}</select> },
            { label: t.priority, el: <select style={S.input} value={newItem.prio} onChange={e=>setNewItem({...newItem,prio:e.target.value})}><option value="urgent">{t.urgent}</option><option value="medium">{t.medium}</option><option value="normal">{t.normal}</option></select> },
            { label: t.currentStock, el: <input type="number" style={S.input} value={newItem.stock} onChange={e=>setNewItem({...newItem,stock:+e.target.value})}/> },
            { label: t.minRequired,  el: <input type="number" style={S.input} value={newItem.min}   onChange={e=>setNewItem({...newItem,min:+e.target.value})}/> },
            { label: t.orderQty,     el: <input type="number" style={S.input} value={newItem.qty}   onChange={e=>setNewItem({...newItem,qty:+e.target.value})}/> },
          ].map(({label,el},i) => (
            <div key={i} style={{marginBottom:"14px"}}>
              <div style={{fontSize:"12px",color:"#8b949e",marginBottom:"6px",fontWeight:"600"}}>{label}</div>
              {el}
            </div>
          ))}
          <div style={{display:"flex",gap:"10px",marginTop:"8px"}}>
            <button style={S.btn("#e94560",true)} onClick={addItem}>{t.save}</button>
            <button style={{...S.ghostBtn,flex:1,textAlign:"center"}} onClick={()=>setView("main")}>{t.cancel}</button>
          </div>
        </div>
      </div>
    </div>
  );

  if (view === "checklist") return (
    <div style={S.page}>
      <div style={{...S.header}}>
        <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"10px"}}>
          <button style={S.ghostBtn} onClick={()=>setView("main")}>{t.back}</button>
          <span style={{fontWeight:"800",fontSize:"16px"}}>{t.checklist}</span>
          <span style={{...S.pill("#4ECDC4"),marginInlineStart:"auto"}}>{checkedCount}/{items.length}</span>
        </div>
        <div style={{display:"flex",gap:"8px"}}>
          <button style={S.ghostBtn} onClick={checkAll}>{t.checkAll}</button>
          <button style={S.ghostBtn} onClick={uncheckAll}>{t.uncheckAll}</button>
        </div>
      </div>
      <div style={{padding:"16px"}}>
        {items.map(item => (
          <div key={item.id} onClick={()=>toggleCheck(item.id)} style={{
            ...S.card, display:"flex", alignItems:"center", gap:"14px",
            cursor:"pointer", opacity: item.checked ? 0.55 : 1,
            transition:"all 0.2s", borderColor: item.checked ? "#4ECDC4" : "#30363d"
          }}>
            <div style={{
              width:"24px", height:"24px", borderRadius:"6px", flexShrink:0,
              background: item.checked ? "#4ECDC4" : "transparent",
              border: item.checked ? "2px solid #4ECDC4" : "2px solid #8b949e",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:"14px", fontWeight:"900", color:"#0d1117"
            }}>{item.checked ? "✓" : ""}</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:"700", fontSize:"15px", textDecoration: item.checked ? "line-through" : "none"}}>{item.name}</div>
              <div style={{fontSize:"12px",color:"#8b949e",marginTop:"2px"}}>{cats[item.cat]} · {item.qty} {units[item.unit]}</div>
            </div>
            <span style={S.pill(PRIO_KEYS[item.prio])}>{t[item.prio]}</span>
          </div>
        ))}
      </div>
    </div>
  );

  if (view === "reminders") return (
    <div style={S.page}>
      <div style={{...S.header}}>
        <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
          <button style={S.ghostBtn} onClick={()=>setView("main")}>{t.back}</button>
          <span style={{fontWeight:"800",fontSize:"16px"}}>{t.reminders}</span>
        </div>
        <div style={{fontSize:"12px",color:"#8b949e",marginTop:"6px"}}>{t.reminderDesc}</div>
      </div>
      <div style={{padding:"16px"}}>

        {/* Notification permission */}
        <div style={{...S.card, marginBottom:"16px"}}>
          <div style={{fontSize:"13px",color:"#8b949e",marginBottom:"10px"}}>
            {notifStatus==="idle" && "Enable browser notifications to receive reminders"}
            {notifStatus==="granted" && <span style={{color:"#4ECDC4"}}>{t.notifGranted}</span>}
            {notifStatus==="denied"  && <span style={{color:"#e94560"}}>{t.notifDenied}</span>}
            {notifStatus==="unsupported" && <span style={{color:"#FF8C00"}}>{t.notifUnsupported}</span>}
          </div>
          {notifStatus === "idle" && (
            <button style={S.btn("#4ECDC4")} onClick={requestNotif}>🔔 Allow Notifications</button>
          )}
        </div>

        {/* Weekly */}
        <ReminderCard
          title={t.weekly} desc={t.weeklyDesc} icon="📅"
          reminder={weeklyReminder} setReminder={setWeeklyReminder}
          days={t.days} inputStyle={S.input} ghostBtn={S.ghostBtn}
          accentColor="#4ECDC4" t={t} single={true}
        />

        {/* Bi-weekly */}
        <div style={S.card}>
          <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px"}}>
            <span style={{fontSize:"22px"}}>📆</span>
            <div>
              <div style={{fontWeight:"800",fontSize:"15px"}}>{t.biWeekly}</div>
              <div style={{fontSize:"12px",color:"#8b949e"}}>{t.biWeeklyDesc}</div>
            </div>
            <label style={{marginInlineStart:"auto",display:"flex",alignItems:"center",gap:"8px",cursor:"pointer"}}>
              <ToggleSwitch
                checked={biReminder1.enabled && biReminder2.enabled}
                onChange={v => { setBiReminder1({...biReminder1,enabled:v}); setBiReminder2({...biReminder2,enabled:v}); }}
                color="#e94560"
              />
            </label>
          </div>
          {/* Day 1 */}
          <div style={{marginBottom:"10px"}}>
            <div style={{fontSize:"11px",color:"#8b949e",marginBottom:"6px"}}>1st Day</div>
            <div style={{display:"flex",gap:"8px"}}>
              <select style={{...S.input,flex:2}} value={biReminder1.day} onChange={e=>setBiReminder1({...biReminder1,day:+e.target.value})}>
                {t.days.map((d,i)=><option key={i} value={i}>{d}</option>)}
              </select>
              <input type="time" style={{...S.input,flex:1}} value={biReminder1.time} onChange={e=>setBiReminder1({...biReminder1,time:e.target.value})}/>
            </div>
          </div>
          {/* Day 2 */}
          <div style={{marginBottom:"14px"}}>
            <div style={{fontSize:"11px",color:"#8b949e",marginBottom:"6px"}}>2nd Day</div>
            <div style={{display:"flex",gap:"8px"}}>
              <select style={{...S.input,flex:2}} value={biReminder2.day} onChange={e=>setBiReminder2({...biReminder2,day:+e.target.value})}>
                {t.days.map((d,i)=><option key={i} value={i}>{d}</option>)}
              </select>
              <input type="time" style={{...S.input,flex:1}} value={biReminder2.time} onChange={e=>setBiReminder2({...biReminder2,time:e.target.value})}/>
            </div>
          </div>
        </div>

        <button style={S.btn("#e94560",true)} onClick={saveReminders}>{t.save} Reminders</button>
        {reminderMsg && <div style={{textAlign:"center",marginTop:"12px",color:"#4ECDC4",fontWeight:"700"}}>{reminderMsg}</div>}
      </div>
    </div>
  );

  if (view === "preview") return (
    <div style={S.page}>
      <div style={{...S.header, display:"flex", alignItems:"center", gap:"12px"}}>
        <button style={S.ghostBtn} onClick={()=>setView("main")}>{t.back}</button>
        <span style={{fontWeight:"800",fontSize:"16px"}}>{t.orderPreview}</span>
      </div>
      <div style={{padding:"16px"}}>
        <div style={{textAlign:"center",marginBottom:"20px"}}>
          <div style={{fontSize:"32px"}}>🍽️</div>
          <div style={{fontSize:"20px",fontWeight:"900",color:"#e94560"}}>JJ Fish & Chicken</div>
          <div style={{fontSize:"12px",color:"#8b949e",marginTop:"4px"}}>{today}</div>
        </div>
        {cats.map((cat,ci) => {
          const ci_items = items.filter(i=>i.cat===ci && i.qty>0);
          if (!ci_items.length) return null;
          return (
            <div key={ci} style={{...S.card}}>
              <div style={{fontWeight:"800",color:"#e94560",marginBottom:"10px",fontSize:"13px"}}>{cat}</div>
              {ci_items.map(item=>(
                <div key={item.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid #21262d"}}>
                  <div>
                    <div style={{fontWeight:"600",fontSize:"14px"}}>{item.name}</div>
                    <div style={{fontSize:"11px",color:"#8b949e"}}>{t.stockLabel}: {item.stock} {units[item.unit]}</div>
                  </div>
                  <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
                    <span style={S.pill(PRIO_KEYS[item.prio])}>{t[item.prio]}</span>
                    <span style={{fontWeight:"900",fontSize:"16px",color:"#4ECDC4"}}>{item.qty} <span style={{fontSize:"12px",color:"#8b949e"}}>{units[item.unit]}</span></span>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
        <div style={{textAlign:"center",padding:"12px",color:"#8b949e",fontSize:"13px"}}>
          {t.totalOrdered}: <strong style={{color:"#e6edf3"}}>{items.filter(i=>i.qty>0).length}</strong>
        </div>
        <button style={S.btn("#e94560",true)} onClick={()=>window.print()}>🖨 {t.print}</button>
      </div>
    </div>
  );

  // ── MAIN VIEW
  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{...S.header}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:"10px",letterSpacing:"2px",color:"#8b949e",textTransform:"uppercase",marginBottom:"4px"}}>{t.appSubtitle}</div>
            <div style={{fontSize:"22px",fontWeight:"900",letterSpacing:"-0.5px"}}>🍽️ JJ Fish & Chicken</div>
          </div>
          {/* Lang toggle */}
          <button onClick={()=>setLang(lang==="en"?"ar":"en")} style={{
            background:"rgba(233,69,96,0.15)", border:"1px solid #e94560",
            color:"#e94560", borderRadius:"8px", padding:"6px 12px",
            fontWeight:"700", cursor:"pointer", fontSize:"13px", fontFamily:"inherit"
          }}>{lang==="en"?"🇸🇦 AR":"🇺🇸 EN"}</button>
        </div>
        {urgentCount > 0 && (
          <div style={{marginTop:"10px",background:"rgba(233,69,96,0.12)",border:"1px solid rgba(233,69,96,0.3)",borderRadius:"8px",padding:"8px 12px",fontSize:"13px",color:"#e94560",fontWeight:"600"}}>
            ⚠️ {urgentCount} {t.urgentBadge}
          </div>
        )}
      </div>

      {/* Stats */}
      <div style={{padding:"14px 16px 0"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"10px",marginBottom:"14px"}}>
          {[
            {label:t.totalItems, val:items.length, color:"#4ECDC4", icon:"📋"},
            {label:t.urgentItems, val:urgentCount, color:"#e94560", icon:"🔴"},
            {label:t.totalQty, val:items.reduce((s,i)=>s+i.qty,0), color:"#FFE66D", icon:"📦"},
          ].map((s,i)=>(
            <div key={i} style={{background:"#161b22",border:"1px solid #30363d",borderRadius:"12px",padding:"12px 8px",textAlign:"center"}}>
              <div style={{fontSize:"20px"}}>{s.icon}</div>
              <div style={{fontSize:"22px",fontWeight:"900",color:s.color,lineHeight:1.1}}>{s.val}</div>
              <div style={{fontSize:"10px",color:"#8b949e",marginTop:"2px"}}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px",marginBottom:"14px"}}>
          <button style={S.btn("#e94560",true)} onClick={()=>setView("addform")}>{t.addItem}</button>
          <button style={S.btn("#4ECDC4",true)} onClick={()=>setView("checklist")}>{t.checklist}</button>
          <button style={S.btn("#FF8C00",true)} onClick={()=>setView("reminders")}>{t.reminders}</button>
          <button style={S.btn("#30363d",true)} onClick={()=>setView("preview")}>{t.printOrder}</button>
        </div>

        {/* Filters */}
        <div style={{display:"flex",gap:"8px",marginBottom:"12px",overflowX:"auto",paddingBottom:"4px"}}>
          <button style={S.tab(filterPri==="all")} onClick={()=>setFilterPri("all")}>{t.filterAll}</button>
          <button style={S.tab(filterPri==="urgent")} onClick={()=>setFilterPri("urgent")}>{t.urgent}</button>
          <button style={S.tab(filterPri==="medium")} onClick={()=>setFilterPri("medium")}>{t.medium}</button>
          <button style={S.tab(filterPri==="normal")} onClick={()=>setFilterPri("normal")}>{t.normal}</button>
        </div>

        {/* Item List */}
        {filtered.length === 0 && (
          <div style={{textAlign:"center",padding:"40px",color:"#8b949e"}}>{t.noItems}</div>
        )}
        {filtered.map(item => (
          <div key={item.id} style={{
            ...S.card,
            borderInlineStart: `3px solid ${PRIO_KEYS[item.prio]}`,
            borderRadius:"0 12px 12px 0"
          }}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"10px"}}>
              <div>
                <div style={{fontWeight:"700",fontSize:"15px"}}>{item.name}</div>
                <div style={{fontSize:"12px",color:"#8b949e",marginTop:"2px"}}>{cats[item.cat]}</div>
              </div>
              <div style={{display:"flex",gap:"6px",alignItems:"center"}}>
                <span style={S.pill(PRIO_KEYS[item.prio])}>{t[item.prio]}</span>
                <button onClick={()=>deleteItem(item.id)} style={{
                  background:"rgba(233,69,96,0.1)",border:"none",
                  color:"#e94560",borderRadius:"6px",padding:"4px 8px",cursor:"pointer",fontSize:"13px"
                }}>✕</button>
              </div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
              <div style={{flex:1,fontSize:"12px",color:"#8b949e"}}>
                {t.stockLabel}: <strong style={{color: item.stock < item.min*0.5 ? "#e94560":"#4ECDC4"}}>{item.stock} {units[item.unit]}</strong>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:"6px"}}>
                <button onClick={()=>updateQty(item.id, item.qty-1)} style={{...S.ghostBtn,padding:"4px 10px",fontSize:"16px"}}>−</button>
                <span style={{fontWeight:"900",fontSize:"16px",minWidth:"32px",textAlign:"center",color:"#4ECDC4"}}>{item.qty}</span>
                <button onClick={()=>updateQty(item.id, item.qty+1)} style={{...S.ghostBtn,padding:"4px 10px",fontSize:"16px"}}>+</button>
                <span style={{fontSize:"11px",color:"#8b949e"}}>{units[item.unit]}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── REMINDER CARD ───────────────────────────────────────────────────────────
function ReminderCard({ title, desc, icon, reminder, setReminder, days, inputStyle, accentColor, t, single }) {
  return (
    <div style={{background:"#161b22",borderRadius:"12px",border:"1px solid #30363d",padding:"16px",marginBottom:"12px"}}>
      <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px"}}>
        <span style={{fontSize:"22px"}}>{icon}</span>
        <div>
          <div style={{fontWeight:"800",fontSize:"15px"}}>{title}</div>
          <div style={{fontSize:"12px",color:"#8b949e"}}>{desc}</div>
        </div>
        <label style={{marginInlineStart:"auto",display:"flex",alignItems:"center",cursor:"pointer"}}>
          <ToggleSwitch checked={reminder.enabled} onChange={v=>setReminder({...reminder,enabled:v})} color={accentColor}/>
        </label>
      </div>
      {reminder.enabled && (
        <div style={{display:"flex",gap:"8px"}}>
          <select style={{...inputStyle,flex:2}} value={reminder.day} onChange={e=>setReminder({...reminder,day:+e.target.value})}>
            {days.map((d,i)=><option key={i} value={i}>{d}</option>)}
          </select>
          <input type="time" style={{...inputStyle,flex:1}} value={reminder.time} onChange={e=>setReminder({...reminder,time:e.target.value})}/>
        </div>
      )}
    </div>
  );
}

// ─── TOGGLE SWITCH ───────────────────────────────────────────────────────────
function ToggleSwitch({ checked, onChange, color="#4ECDC4" }) {
  return (
    <div onClick={()=>onChange(!checked)} style={{
      width:"44px", height:"24px", borderRadius:"12px",
      background: checked ? color : "#30363d",
      position:"relative", cursor:"pointer", transition:"background 0.25s", flexShrink:0
    }}>
      <div style={{
        position:"absolute", top:"3px",
        left: checked ? "23px" : "3px",
        width:"18px", height:"18px", borderRadius:"50%",
        background:"white", transition:"left 0.25s",
        boxShadow:"0 1px 4px rgba(0,0,0,0.4)"
      }}/>
    </div>
  );
}
