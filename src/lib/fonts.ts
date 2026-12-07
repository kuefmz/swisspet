import localFont from "next/font/local";
export const editorialFont = localFont({
  src: [
    {
      path: "../../public/fonts/Barlow-Regular.woff",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Barlow-Bold.woff",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-editorial",
});
