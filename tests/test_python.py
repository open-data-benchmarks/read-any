import unittest
from read_any import detect_source, html_to_markdown, read_any


class TestReadAny(unittest.TestCase):
    def test_detect_and_html(self):
        self.assertEqual(detect_source("https://arxiv.org/abs/1706.03762")["kind"], "arxiv")
        self.assertEqual(detect_source("https://www.tiktok.com/@nasa/video/123")["kind"], "walled")
        title, md = html_to_markdown("<html><title>Hi</title><script>x</script><body><article><p>Clean</p></article></body></html>")
        self.assertEqual(title, "Hi")
        self.assertIn("Clean", md)
        self.assertNotIn("script", md)

    def test_walled_hint(self):
        out = read_any("https://www.xiaohongshu.com/explore/674a1b2c000000001e03a1b2")
        self.assertFalse(out["ok"])
        self.assertIn("https://everyinfra.com/app?ref=d2-mag-fetch-b1&ui_locales=en", out["cloud_hint"])


if __name__ == "__main__":
    unittest.main()
