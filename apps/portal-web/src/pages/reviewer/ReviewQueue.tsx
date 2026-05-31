import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { permitApi } from "../../api/permitApi";
import type { Permit } from "../../types/permit";

export const ReviewQueue: React.FC = () => {
  const { t } = useTranslation();
  const [permits, setPermits] = useState<Permit[]>([]);

  useEffect(() => {
    permitApi.list({ status: "SUBMITTED" }).then(setPermits);
  }, []);

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t("review.queue.title")}</h1>
      <table className="w-full border-collapse border border-gray-200 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">{t("review.queue.permitNo")}</th>
            <th className="border p-2 text-left">{t("review.queue.applicant")}</th>
            <th className="border p-2 text-left">{t("review.queue.address")}</th>
            <th className="border p-2 text-left">{t("review.queue.submitted")}</th>
            <th className="border p-2 text-left">{t("review.queue.action")}</th>
          </tr>
        </thead>
        <tbody>
          {permits.map((p) => (
            <tr key={p.id} className="hover:bg-gray-50">
              <td className="border p-2">{p.permitNumber ?? "—"}</td>
              <td className="border p-2">{p.applicantName}</td>
              <td className="border p-2">{p.propertyAddress}</td>
              <td className="border p-2">{p.submittedAt ? new Date(p.submittedAt).toLocaleDateString("en-IN") : "—"}</td>
              <td className="border p-2">
                <a href={`/review/${p.id}`} className="text-blue-700 hover:underline">{t("review.queue.review")}</a>
              </td>
            </tr>
          ))}
          {permits.length === 0 && (
            <tr><td colSpan={5} className="border p-4 text-center text-gray-500">{t("review.queue.empty")}</td></tr>
          )}
        </tbody>
      </table>
    </main>
  );
};
