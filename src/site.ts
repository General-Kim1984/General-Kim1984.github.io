export const site = {
  name: "",
  author: "",
  bio: "",
  avatar: "/photos/30.webp",
  background: "/photos/4.webp",
  featured: ["year", "road", "evening"],
};
export const sections = {
  life: "生活",
  travel: "旅行",
  learn: "学习",
  career: "学业与工作",
  thoughts: "思考",
  about: "关于我",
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
