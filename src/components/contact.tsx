"use client";

import { useState, FormEvent, useEffect } from "react";

interface FormData {
  nom: string;
  email: string;
  telephone: string;
  sujet: string;
  message: string;
}

export default function Contact() {
  const [formData, setFormData] = useState<FormData>({
    nom: "",
    email: "",
    telephone: "",
    sujet: "",
    message: "",
  });

  const [status, setStatus] = useState<{
    type: "idle" | "loading" | "success" | "error";
    message: string;
  }>({
    type: "idle",
    message: "",
  });

  // Verifye si formData ap chanje
  useEffect(() => {
    console.log("formData :", formData);
  }, [formData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    console.log("Champ modifie :", name, value);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ type: "loading", message: "Envoi en cours..." });

    try {
      const response = await fetch("https://formspree.io/f/mgogdroy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatus({
          type: "success",
          message: "✅ Votre message a bien été envoyé ! Je vous répondrai rapidement.",
        });
        setFormData({
          nom: "",
          email: "",
          telephone: "",
          sujet: "",
          message: "",
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Une erreur est survenue.");
      }
    } catch (error: any) {
      setStatus({
        type: "error",
        message: `❌ ${error.message || "Erreur lors de l'envoi."}`,
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto my-10 px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 bg-white rounded-3xl shadow-xl overflow-hidden">
        {/* ===== SECTION GAUCHE : INFOS ===== */}
        <div className="lg:col-span-2 bg-gradient-to-br from-[#0b1120] to-[#1a2332] text-white p-8 md:p-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Restons en contact</h2>
          <p className="text-gray-400 text-sm md:text-base border-l-4 border-blue-500 pl-4 mb-8">
            Une question, une idée ? Écrivez‑moi, je vous réponds dans les plus brefs délais.
          </p>

          <div className="space-y-5">
            <InfoItem icon="✉️" label="Email" value="jerryinnocent123@gmail.com" />
            <InfoItem icon="📱" label="Téléphone" value="+509 4705-2085" />
            <InfoItem icon="📍" label="Adresse" value="Port-au-Prince" />
            <InfoItem icon="🧑" label="Disponibilité" value="Lun – Ven · 9h – 16h" />
          </div>

          <div className="flex gap-3 mt-8">
            <SocialLink href="https://www.tiktok.com/@jey_services?is_from_webapp=1&sender_device=pc" icon="🔗" />
          </div>
        </div>

        {/* ===== SECTION DROITE : FORMULAIRE ===== */}
        <div className="lg:col-span-3 p-8 md:p-10">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-1">
             Envoyez un message
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            Tous les champs avec <span className="text-red-500">*</span> sont obligatoires.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-black">
              <FormField
                label="Nom complet"
                name="nom"
                type="text"
                placeholder="Jean Dupont"
                required
                value={formData.nom}
                onChange={handleChange}
              />
              <FormField
                label="Adresse email"
                name="email"
                type="email"
                placeholder="jean@exemple.com"
                required
                value={formData.email}
                onChange={handleChange}
              />
            <FormField
              label="Téléphone"
              name="telephone"
              type="tel"
              placeholder="+33 6 12 34 56 78"
              required={false}
              value={formData.telephone}
              onChange={handleChange}
            />

            <FormField
              label="Sujet"
              name="sujet"
              type="text"
              placeholder="Demande de renseignement"
              required
              value={formData.sujet}
              onChange={handleChange}
              
            />
            </div>


            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                placeholder="Bonjour, je souhaite en savoir plus sur…"
                required
                value={formData.message}
                onChange={handleChange}
                className="text-black w-full px-4 py-3 border border-gray-300 rounded-2xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition resize-y"
              />
            </div>

            <button
              type="submit"
              disabled={status.type === "loading"}
              className="w-full bg-[#0f172a] hover:bg-[#1e293b] text-white font-semibold py-3 px-6 rounded-3xl transition shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {status.type === "loading" ? (
                <>
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Envoi en cours…
                </>
              ) : (
                <>
                  <span>📨</span> Envoyer le message
                </>
              )}
            </button>

            {status.type !== "idle" && status.type !== "loading" && (
              <div
                className={`mt-4 p-3 rounded-xl text-center font-medium ${
                  status.type === "success"
                    ? "bg-green-100 text-green-700 border border-green-300"
                    : "bg-red-100 text-red-700 border border-red-300"
                }`}
              >
                {status.message}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

// ===== SOUS-COMPOSANTS =====

function InfoItem({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-start gap-4 hover:translate-x-1 transition">
      <span className="text-xl bg-blue-500/10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
        {icon}
      </span>
      <div>
        <p className="text-xs uppercase tracking-wider text-gray-400">{label}</p>
        <p className="font-medium text-gray-100">{value}</p>
      </div>
    </div>
  );
}

function SocialLink({ href, icon }: { href: string; icon: string }) {
  return (
    <a
      href={href}
      className="w-11 h-11 rounded-full bg-white/5 hover:bg-blue-500 text-gray-300 hover:text-white flex items-center justify-center text-lg transition"
      aria-label="Réseau social"
    >
      {icon}
    </a>
  );
}

function FormField({
  label,
  name,
  type,
  placeholder,
  required,
  value,
  onChange,
}: {
  label: string;
  name: string;
  type: string;
  placeholder: string;
  required?: boolean;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        value={value}
        onChange={onChange}
        autoComplete="off"
        className="w-full px-4 py-3 border border-gray-300 rounded-2xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
      />
    </div>
  );
}