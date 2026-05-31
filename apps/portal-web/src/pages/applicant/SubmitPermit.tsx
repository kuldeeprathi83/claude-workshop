import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { permitApi } from "../../api/permitApi";

export const SubmitPermit: React.FC = () => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    propertyAddress: "",
    plotAreaSqm: "",
    constructionType: "residential",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    try {
      await permitApi.create(form);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t("permit.apply.title")}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">{t("permit.apply.address")}</label>
          <input
            type="text"
            required
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            value={form.propertyAddress}
            onChange={(e) => setForm({ ...form, propertyAddress: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">{t("permit.apply.plotArea")}</label>
          <input
            type="number"
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            value={form.plotAreaSqm}
            onChange={(e) => setForm({ ...form, plotAreaSqm: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">{t("permit.apply.type")}</label>
          <select
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            value={form.constructionType}
            onChange={(e) => setForm({ ...form, constructionType: e.target.value })}
          >
            <option value="residential">{t("permit.type.residential")}</option>
            <option value="commercial">{t("permit.type.commercial")}</option>
            <option value="industrial">{t("permit.type.industrial")}</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="w-full bg-blue-700 text-white py-2 px-4 rounded-md hover:bg-blue-800 disabled:opacity-50"
        >
          {status === "submitting" ? t("common.submitting") : t("permit.apply.submit")}
        </button>
        {status === "done" && <p className="text-green-600">{t("permit.apply.success")}</p>}
        {status === "error" && <p className="text-red-600">{t("permit.apply.error")}</p>}
      </form>
    </main>
  );
};
