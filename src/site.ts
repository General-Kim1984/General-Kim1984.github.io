import settings from "./site-settings.json";
export const site = { ...settings, featured: settings.featured as string[] };
export const sections = {
  life: "生活",
  travel: "旅行",
  learn: "学习",
  career: "学业与工作",
  thoughts: "思考",
  about: "个人简介",
};
export const date = (d: Date) =>
  d.toISOString().slice(0, 10).replaceAll("-", ".");
export const stats = (s: string) => {
  let count = (
    s
      .replace(/!\[.*?\]\(.*?\)|<[^>]*>/g, "")
      .match(/[\p{Script=Han}]|[a-zA-Z0-9]+/gu) || []
  ).length;
  return { count, minutes: Math.max(1, Math.ceil(count / 380)) };
};
