import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// 画面はDBの内容をその都度表示するため、ISR用のキャッシュ（R2）は使わない。
export default defineCloudflareConfig({});
