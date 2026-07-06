"use client";

import { useEffect, useState } from "react";
import { supabase, TABLE } from "@/lib/supabase";

const LABELS = {
  negocio_nombre: "Nombre del negocio",
  negocio_rubro: "A qué se dedica",
  negocio_desc: "Descripción (la escribió)",
  negocio_palabras: "Palabras clave (redacta NEXO)",
  desc_modo: "Modo descripción",
  objetivos: "Objetivos de la web",
  telefono: "Teléfono",
  whatsapp: "WhatsApp del negocio",
  tiene_local: "¿Tiene local?",
  direccion: "Dirección",
  mostrar_mapa: "Mostrar mapa",
  horarios: "Horarios",
  instagram: "Instagram",
  facebook: "Facebook",
  otras_redes: "Otras redes",
  productos: "Productos / servicios",
  tiene_logo: "¿Tiene logo?",
  estilo_sensacion: "Estilo (sensación)",
  estilo_color_modo: "Colores",
  estilo_tonos: "Tonos preferidos",
  estilo_fondo: "Fondo",
  ref_modo: "¿Tiene referencias?",
  referencias: "Webs de referencia",
  resenas_modo: "¿Reseñas?",
  resenas: "Reseñas",
  cierre: "Comentario final",
  contacto_nombre: "Contacto — nombre",
  contacto_whatsapp: "Contacto — WhatsApp",
};

function val(v) {
  if (v == null || v === "") return "—";
  if (Array.isArray(v)) {
    if (v.length === 0) return "—";
    if (typeof v[0] === "object") {
      return v
        .map((o) => Object.values(o).filter(Boolean).join(" · "))
        .filter(Boolean)
        .join("\n") || "—";
    }
    return v.join(", ");
  }
  return String(v);
}

export default function Admin() {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from(TABLE)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) setErr(error.message);
      else setRows(data || []);
    })();
  }, []);

  return (
    <main className="admin-wrap">
      <div className="brandbar">
        <span className="brand-dot" />
        <b>NEXO</b>
        <span>· Respuestas del formulario</span>
      </div>

      {err && <p className="center-note">Error al cargar: {err}<br />¿Corriste el SQL en Supabase?</p>}
      {!rows && !err && <div className="center-note"><div className="spinner" /><p style={{ marginTop: 12 }}>Cargando…</p></div>}
      {rows && rows.length === 0 && <p className="center-note">Todavía no llegó ninguna respuesta.</p>}

      {rows && rows.map((r) => {
        const fecha = new Date(r.created_at).toLocaleString("es-AR");
        const d = r.data || {};
        return (
          <details className="resp" key={r.id}>
            <summary>
              <span>{r.negocio_nombre || "Sin nombre"}</span>
              <span className="meta">{r.contacto_nombre || ""} · {fecha}</span>
            </summary>
            <div className="resp-body">
              {Object.keys(LABELS).map((k) =>
                d[k] === undefined ? null : (
                  <div className="kv" key={k}>
                    <div className="k">{LABELS[k]}</div>
                    <div className="v">{val(d[k])}</div>
                  </div>
                )
              )}
              {Array.isArray(r.archivos) && r.archivos.length > 0 && (
                <div className="kv">
                  <div className="k">Archivos ({r.archivos.length})</div>
                  <div className="files">
                    {r.archivos.map((a, i) => (
                      <a href={a.url} target="_blank" rel="noopener" key={i} title={`${a.tipo}: ${a.nombre || ""}`}>
                        <img src={a.url} alt={a.tipo} />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </details>
        );
      })}
    </main>
  );
}
