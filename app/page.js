"use client";

import { useState } from "react";
import { supabase, BUCKET, TABLE } from "@/lib/supabase";

/* ---------- helpers de UI ---------- */
function Field({ q, optional, help, children }) {
  return (
    <div className="field">
      <label className="q">
        {q} {optional && <span className="opt">(opcional)</span>}
      </label>
      {help && <p className="help">{help}</p>}
      {children}
    </div>
  );
}

function Chips({ options, value = [], onToggle }) {
  return (
    <div className="chips">
      {options.map((o) => (
        <span key={o} className={`chip ${value.includes(o) ? "on" : ""}`} onClick={() => onToggle(o)}>
          {o}
        </span>
      ))}
    </div>
  );
}

function OptionCards({ options, value, onPick, two }) {
  return (
    <div className={`opts ${two ? "two" : ""}`}>
      {options.map((o) => (
        <div key={o.value} className={`optcard ${value === o.value ? "on" : ""}`} onClick={() => onPick(o.value)}>
          {o.emoji && <span className="oe">{o.emoji}</span>}
          <span>
            <b>{o.label}</b>
            {o.desc && <small>{o.desc}</small>}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---------- estado inicial ---------- */
const initial = {
  negocio_nombre: "", negocio_rubro: "", desc_modo: "yo", negocio_desc: "", negocio_palabras: "",
  objetivos: [],
  telefono: "", whatsapp: "", tiene_local: "", direccion: "", mostrar_mapa: "",
  horarios: "",
  instagram: "", facebook: "", otras_redes: "",
  productos: [{ nombre: "", precio: "", descripcion: "" }],
  tiene_logo: "",
  estilo_sensacion: "", estilo_color_modo: "", estilo_tonos: "", estilo_fondo: "",
  ref_modo: "", referencias: [{ link: "", gusta: "" }],
  resenas_modo: "", resenas: [{ texto: "", autor: "" }],
  cierre: "", contacto_nombre: "", contacto_whatsapp: "",
};

export default function Page() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(initial);
  const [fotos, setFotos] = useState([]);
  const [logo, setLogo] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const toggle = (k, v) =>
    setData((d) => ({ ...d, [k]: d[k].includes(v) ? d[k].filter((x) => x !== v) : [...d[k], v] }));

  const steps = [
    {
      emoji: "🧑‍💼", title: "Contanos de tu negocio", sub: "Lo básico para arrancar.",
      body: (
        <div className="fields">
          <Field q="¿Cómo se llama tu negocio?" help="El nombre tal cual lo conocen tus clientes.">
            <input type="text" value={data.negocio_nombre} placeholder="Ej: Panadería La Espiga"
              onChange={(e) => set("negocio_nombre", e.target.value)} />
          </Field>
          <Field q="¿A qué se dedica? En una frase." help="Simple y directo.">
            <input type="text" value={data.negocio_rubro} placeholder="Ej: Panadería y pastelería artesanal"
              onChange={(e) => set("negocio_rubro", e.target.value)} />
          </Field>
          <Field q="Descripción de lo que ofrecés">
            <OptionCards two value={data.desc_modo} onPick={(v) => set("desc_modo", v)}
              options={[{ value: "yo", emoji: "✍️", label: "La escribo yo" }, { value: "redacta", emoji: "🤖", label: "Redactala vos" }]} />
            {data.desc_modo === "yo" ? (
              <textarea style={{ marginTop: 10 }} value={data.negocio_desc}
                placeholder="Contá con tus palabras qué ofrecés, hace cuánto, qué te hace distinto..."
                onChange={(e) => set("negocio_desc", e.target.value)} />
            ) : (
              <textarea style={{ marginTop: 10 }} value={data.negocio_palabras}
                placeholder="Escribí unas palabras clave y yo armo el texto. Ej: casera, familiar, delivery, 10 años"
                onChange={(e) => set("negocio_palabras", e.target.value)} />
            )}
          </Field>
        </div>
      ),
      valid: () => data.negocio_nombre.trim().length > 0,
    },
    {
      emoji: "🎯", title: "¿Qué querés lograr con la web?", sub: "Tocá todas las que quieras.",
      body: (
        <div className="fields">
          <Field q="Elegí lo que más te importa">
            <Chips value={data.objetivos} onToggle={(v) => toggle("objetivos", v)}
              options={["Que me encuentren en Google", "Que se vea profesional", "Que me contacten fácil", "Mostrar mis trabajos o productos", "Todas"]} />
          </Field>
        </div>
      ),
    },
    {
      emoji: "📍", title: "Contacto y ubicación", sub: "Para que te puedan encontrar y escribir.",
      body: (
        <div className="fields">
          <Field q="Teléfono" help="El número donde te contactan.">
            <input type="tel" value={data.telefono} placeholder="Ej: 351 555 5555" onChange={(e) => set("telefono", e.target.value)} />
          </Field>
          <Field q="WhatsApp" optional help="Solo si es distinto al teléfono de arriba.">
            <input type="tel" value={data.whatsapp} placeholder="Ej: 351 444 4444" onChange={(e) => set("whatsapp", e.target.value)} />
          </Field>
          <Field q="¿Tenés local físico?">
            <OptionCards two value={data.tiene_local} onPick={(v) => set("tiene_local", v)}
              options={[{ value: "si", emoji: "🏬", label: "Sí, tengo local" }, { value: "no", emoji: "🚚", label: "No tengo local" }]} />
            {data.tiene_local === "si" && (
              <input type="text" style={{ marginTop: 10 }} value={data.direccion}
                placeholder="Dirección: calle, número, ciudad" onChange={(e) => set("direccion", e.target.value)} />
            )}
          </Field>
          {data.tiene_local === "si" && (
            <Field q="¿Querés que la web muestre el mapa de ubicación?">
              <OptionCards two value={data.mostrar_mapa} onPick={(v) => set("mostrar_mapa", v)}
                options={[{ value: "si", emoji: "🗺️", label: "Sí" }, { value: "no", emoji: "🙅", label: "No" }]} />
            </Field>
          )}
        </div>
      ),
    },
    {
      emoji: "🕒", title: "Horarios de atención", sub: "Cuándo estás abierto.",
      body: (
        <div className="fields">
          <Field q="Escribí tus horarios" help="Ejemplo: Lunes a viernes de 9 a 18, sábados de 9 a 13.">
            <textarea value={data.horarios} placeholder="Lunes a viernes de 9 a 18, sábados de 9 a 13"
              onChange={(e) => set("horarios", e.target.value)} />
          </Field>
        </div>
      ),
    },
    {
      emoji: "📱", title: "Redes sociales", sub: "Dejá en blanco las que no uses.",
      body: (
        <div className="fields">
          <Field q="Instagram" optional help="Pegá el link o tu usuario.">
            <input type="text" value={data.instagram} placeholder="instagram.com/tunegocio" onChange={(e) => set("instagram", e.target.value)} />
          </Field>
          <Field q="Facebook" optional>
            <input type="text" value={data.facebook} placeholder="facebook.com/tunegocio" onChange={(e) => set("facebook", e.target.value)} />
          </Field>
          <Field q="Otras redes" optional help="TikTok, YouTube, etc.">
            <input type="text" value={data.otras_redes} placeholder="Link de otra red" onChange={(e) => set("otras_redes", e.target.value)} />
          </Field>
        </div>
      ),
    },
    {
      emoji: "🛍️", title: "Productos o servicios", sub: "Los principales que querés mostrar.",
      body: (
        <div className="fields">
          <Field q="Agregá tus productos o servicios" help="El precio es opcional: podés poner 'a consultar'.">
            {data.productos.map((p, i) => (
              <div className="item" key={i}>
                {data.productos.length > 1 && (
                  <button className="item-del" onClick={() => set("productos", data.productos.filter((_, j) => j !== i))}>×</button>
                )}
                <input type="text" value={p.nombre} placeholder="Nombre (ej: Torta personalizada)"
                  onChange={(e) => set("productos", data.productos.map((x, j) => j === i ? { ...x, nombre: e.target.value } : x))} />
                <input type="text" value={p.precio} placeholder="Precio o 'a consultar' (opcional)"
                  onChange={(e) => set("productos", data.productos.map((x, j) => j === i ? { ...x, precio: e.target.value } : x))} />
                <input type="text" value={p.descripcion} placeholder="Breve descripción (opcional)"
                  onChange={(e) => set("productos", data.productos.map((x, j) => j === i ? { ...x, descripcion: e.target.value } : x))} />
              </div>
            ))}
            <button className="btn-add" onClick={() => set("productos", [...data.productos, { nombre: "", precio: "", descripcion: "" }])}>
              + Agregar otro
            </button>
          </Field>
        </div>
      ),
    },
    {
      emoji: "📸", title: "Fotos y logo", sub: "Mientras mejores las fotos, mejor queda tu web.",
      body: (
        <div className="fields">
          <Field q="Subí fotos de tu local, productos o trabajos" optional help="Elegí fotos claras y de buena calidad. Podés subir varias.">
            <label className="drop">
              <span className="di">📷</span>
              <p>Tocá para elegir fotos</p>
              <input type="file" accept="image/*" multiple hidden
                onChange={(e) => setFotos((f) => [...f, ...Array.from(e.target.files || [])])} />
            </label>
            {fotos.length > 0 && (
              <div className="thumbs">
                {fotos.map((f, i) => (
                  <div className="thumb" key={i}>
                    <img src={URL.createObjectURL(f)} alt="" />
                    <button onClick={() => setFotos((arr) => arr.filter((_, j) => j !== i))}>×</button>
                  </div>
                ))}
              </div>
            )}
          </Field>
          <Field q="¿Tenés logo?">
            <OptionCards two value={data.tiene_logo} onPick={(v) => set("tiene_logo", v)}
              options={[{ value: "si", emoji: "🎨", label: "Sí, lo subo" }, { value: "no", emoji: "🕗", label: "Todavía no tengo" }]} />
            {data.tiene_logo === "si" && (
              <label className="drop" style={{ marginTop: 10 }}>
                <span className="di">⬆️</span>
                <p>{logo ? logo.name : "Tocá para subir tu logo"}</p>
                <input type="file" accept="image/*" hidden onChange={(e) => setLogo(e.target.files?.[0] || null)} />
              </label>
            )}
          </Field>
        </div>
      ),
    },
    {
      emoji: "🎨", title: "Estilo de tu web", sub: "No hay respuestas incorrectas, elegí lo que más te guste.",
      body: (
        <div className="fields">
          <Field q="¿Qué sensación querés que transmita?">
            <OptionCards value={data.estilo_sensacion} onPick={(v) => set("estilo_sensacion", v)}
              options={[
                { value: "simple", emoji: "🤍", label: "Simple y limpia", desc: "Clara, ordenada, al grano" },
                { value: "moderna", emoji: "✨", label: "Moderna", desc: "Actual, con onda" },
                { value: "elegante", emoji: "🥂", label: "Elegante", desc: "Sobria y prolija" },
                { value: "colorida", emoji: "🌈", label: "Colorida y llamativa", desc: "Vibrante, que llame la atención" },
              ]} />
          </Field>
          <Field q="Colores">
            <OptionCards value={data.estilo_color_modo} onPick={(v) => set("estilo_color_modo", v)}
              options={[
                { value: "marca", emoji: "🎯", label: "Los de mi marca", desc: "Ya tengo mis colores" },
                { value: "elegir", emoji: "🖌️", label: "Elegir tonos", desc: "Te digo qué colores me gustan" },
                { value: "vos", emoji: "🙌", label: "Que decidas vos", desc: "Confío en el diseño" },
              ]} />
            {data.estilo_color_modo === "elegir" && (
              <input type="text" style={{ marginTop: 10 }} value={data.estilo_tonos}
                placeholder="Ej: verde y blanco, tonos tierra, azul..." onChange={(e) => set("estilo_tonos", e.target.value)} />
            )}
          </Field>
          <Field q="¿Fondo claro u oscuro?">
            <OptionCards two value={data.estilo_fondo} onPick={(v) => set("estilo_fondo", v)}
              options={[{ value: "claro", emoji: "☀️", label: "Claro" }, { value: "oscuro", emoji: "🌙", label: "Oscuro" }]} />
          </Field>
        </div>
      ),
    },
    {
      emoji: "🔗", title: "Referencias", sub: "¿Viste alguna web que te guste?",
      body: (
        <div className="fields">
          <Field q="¿Tenés webs de referencia?">
            <OptionCards two value={data.ref_modo} onPick={(v) => set("ref_modo", v)}
              options={[{ value: "tengo", emoji: "🔗", label: "Sí, tengo" }, { value: "confio", emoji: "🙌", label: "Confío en el diseño" }]} />
          </Field>
          {data.ref_modo === "tengo" && (
            <Field q="Pegá 1 o 2 links y contanos qué te gusta de cada una">
              {data.referencias.map((r, i) => (
                <div className="item" key={i}>
                  {data.referencias.length > 1 && (
                    <button className="item-del" onClick={() => set("referencias", data.referencias.filter((_, j) => j !== i))}>×</button>
                  )}
                  <input type="text" value={r.link} placeholder="https://..."
                    onChange={(e) => set("referencias", data.referencias.map((x, j) => j === i ? { ...x, link: e.target.value } : x))} />
                  <input type="text" value={r.gusta} placeholder="Qué te gusta (ej: los colores, lo simple...)"
                    onChange={(e) => set("referencias", data.referencias.map((x, j) => j === i ? { ...x, gusta: e.target.value } : x))} />
                </div>
              ))}
              {data.referencias.length < 2 && (
                <button className="btn-add" onClick={() => set("referencias", [...data.referencias, { link: "", gusta: "" }])}>+ Agregar otra</button>
              )}
            </Field>
          )}
        </div>
      ),
    },
    {
      emoji: "⭐", title: "Reseñas de clientes", sub: "Los comentarios de otros generan confianza.",
      body: (
        <div className="fields">
          <Field q="¿Querés mostrar reseñas?">
            <OptionCards two value={data.resenas_modo} onPick={(v) => set("resenas_modo", v)}
              options={[{ value: "cargar", emoji: "✍️", label: "Cargar ahora" }, { value: "despues", emoji: "🕗", label: "Agregar después" }]} />
          </Field>
          {data.resenas_modo === "cargar" && (
            <Field q="Escribí las reseñas o comentarios">
              {data.resenas.map((r, i) => (
                <div className="item" key={i}>
                  {data.resenas.length > 1 && (
                    <button className="item-del" onClick={() => set("resenas", data.resenas.filter((_, j) => j !== i))}>×</button>
                  )}
                  <textarea value={r.texto} placeholder='Ej: "Excelente atención, súper recomendables."'
                    onChange={(e) => set("resenas", data.resenas.map((x, j) => j === i ? { ...x, texto: e.target.value } : x))} />
                  <input type="text" value={r.autor} placeholder="Nombre del cliente (opcional)"
                    onChange={(e) => set("resenas", data.resenas.map((x, j) => j === i ? { ...x, autor: e.target.value } : x))} />
                </div>
              ))}
              <button className="btn-add" onClick={() => set("resenas", [...data.resenas, { texto: "", autor: "" }])}>+ Agregar otra</button>
            </Field>
          )}
        </div>
      ),
    },
    {
      emoji: "✅", title: "¡Último paso!", sub: "Dejanos cómo contactarte.",
      body: (
        <div className="fields">
          <Field q="¿Algo más que quieras aclarar o pedir?" optional>
            <textarea value={data.cierre} placeholder="Cualquier detalle o pedido especial..." onChange={(e) => set("cierre", e.target.value)} />
          </Field>
          <Field q="Tu nombre" help="Para dirigirnos a vos.">
            <input type="text" value={data.contacto_nombre} placeholder="Ej: María González" onChange={(e) => set("contacto_nombre", e.target.value)} />
          </Field>
          <Field q="Tu WhatsApp" help="Para responderte y coordinar.">
            <input type="tel" value={data.contacto_whatsapp} placeholder="Ej: 351 555 5555" onChange={(e) => set("contacto_whatsapp", e.target.value)} />
          </Field>
        </div>
      ),
      valid: () => data.contacto_nombre.trim() && data.contacto_whatsapp.trim(),
    },
  ];

  const total = steps.length;
  const isWelcome = step === 0;
  const idx = step - 1;
  const current = isWelcome ? null : steps[idx];
  const isLast = idx === total - 1;
  const pct = isWelcome ? 0 : Math.round((step / total) * 100);
  const canNext = !current?.valid || current.valid();

  async function submit() {
    setSending(true);
    setError("");
    try {
      const id = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());
      const archivos = [];
      const clean = (n) => n.replace(/[^a-zA-Z0-9._-]/g, "_");

      for (let i = 0; i < fotos.length; i++) {
        const f = fotos[i];
        const path = `${id}/foto-${i}-${clean(f.name)}`;
        const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, f, { upsert: true });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
        archivos.push({ tipo: "foto", url: pub.publicUrl, nombre: f.name });
      }
      if (logo) {
        const path = `${id}/logo-${clean(logo.name)}`;
        const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, logo, { upsert: true });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
        archivos.push({ tipo: "logo", url: pub.publicUrl, nombre: logo.name });
      }

      const { error: insErr } = await supabase.from(TABLE).insert({
        id,
        negocio_nombre: data.negocio_nombre || null,
        contacto_nombre: data.contacto_nombre || null,
        contacto_whatsapp: data.contacto_whatsapp || null,
        data,
        archivos,
      });
      if (insErr) throw insErr;
      setDone(true);
      window.scrollTo({ top: 0 });
    } catch (e) {
      console.error(e);
      setError("No pudimos enviar el formulario. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setSending(false);
    }
  }

  const next = () => {
    setError("");
    if (isLast) return submit();
    setStep((s) => s + 1);
    window.scrollTo({ top: 0 });
  };
  const back = () => { setError(""); setStep((s) => Math.max(0, s - 1)); window.scrollTo({ top: 0 }); };

  return (
    <main className="wrap">
      <div className="brandbar">
        <span className="brand-dot" />
        <b>NEXO</b>
        <span>· Armamos tu web</span>
      </div>

      {done ? (
        <div className="thanks">
          <div className="big">🎉</div>
          <h2>¡Gracias{data.contacto_nombre ? `, ${data.contacto_nombre}` : ""}!</h2>
          <p>Recibimos toda tu información. Nos vamos a poner en contacto por WhatsApp para empezar a armar tu página. ¡Hablamos pronto!</p>
        </div>
      ) : isWelcome ? (
        <div className="card">
          <span className="step-emoji">👋</span>
          <h1 className="step-title">Contanos de tu negocio y te armamos la web</h1>
          <p className="step-sub">
            Son unas preguntas simples, se responden del celular en unos 5 minutos.
            No hace falta que sepas nada de diseño ni de tecnología: cada pregunta te guía.
          </p>
          <div className="nav">
            <button className="btn btn-primary" onClick={() => setStep(1)}>Empezar →</button>
          </div>
        </div>
      ) : (
        <>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
          <div className="progress-label"><span>Paso {step} de {total}</span><span>{pct}%</span></div>

          <div className="card">
            <span className="step-emoji">{current.emoji}</span>
            <h1 className="step-title">{current.title}</h1>
            <p className="step-sub">{current.sub}</p>
            {current.body}

            {error && <p style={{ color: "var(--fuchsia)", marginTop: 14, fontSize: 14 }}>{error}</p>}

            <div className="nav">
              <button className="btn" onClick={back} disabled={sending}>← Atrás</button>
              <button className={`btn btn-primary ${isLast ? "send" : ""}`} onClick={next} disabled={!canNext || sending}>
                {sending ? "Enviando…" : isLast ? "Enviar ✓" : "Siguiente →"}
              </button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
