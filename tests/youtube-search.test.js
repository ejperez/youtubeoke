import assert from "node:assert/strict";
import test from "node:test";
import { searchVideos } from "../dist/services/youtube.js";

const makeVideoRenderer = (id, title) => ({
  videoRenderer: {
    videoId: id,
    title: { simpleText: title },
    ownerText: { runs: [{ text: "Test channel" }] },
    thumbnail: { thumbnails: [{ url: `https://example.com/${id}.jpg` }] },
    lengthText: { simpleText: "3:00" },
  },
});

const makeInitialPageHtml = () => {
  const config = {
    INNERTUBE_API_KEY: "test-key",
    INNERTUBE_CONTEXT: { client: { clientName: "WEB" } },
  };
  const initialData = {
    contents: {
      twoColumnSearchResultsRenderer: {
        primaryContents: {
          sectionListRenderer: {
            contents: [
              {
                itemSectionRenderer: {
                  contents: [makeVideoRenderer("first", "First video")],
                },
              },
              {
                continuationItemRenderer: {
                  continuationEndpoint: {
                    continuationCommand: { token: "continuation-1" },
                  },
                },
              },
            ],
          },
        },
      },
    },
  };

  return `ytcfg.set(${JSON.stringify(config)}); window["ytInitialData"] = ${JSON.stringify(initialData)};`;
};

const makeResponse = ({ status = 200, body, text } = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
  text: async () => text,
});

for (const reason of ["quotaExceeded", "rateLimitExceeded"]) {
  test(`uses YouTube fallback for ${reason}`, async (t) => {
    const originalFetch = globalThis.fetch;
    const requests = [];
    globalThis.fetch = async (url, options) => {
      requests.push({ url: String(url), options });

      if (requests.length === 1) {
        return makeResponse({
          status: 403,
          body: {
            error: {
              message: "Quota unavailable",
              errors: [{ reason }],
            },
          },
        });
      }

      if (requests.length === 2) {
        return makeResponse({ text: makeInitialPageHtml() });
      }

      return makeResponse({
        body: {
          onResponseReceivedCommands: [
            {
              appendContinuationItemsAction: {
                continuationItems: [
                  makeVideoRenderer("second", "Second video"),
                ],
              },
            },
          ],
        },
      });
    };
    t.after(() => {
      globalThis.fetch = originalFetch;
    });

    const firstPage = await searchVideos("karaoke");

    assert.deepEqual(firstPage.items, [
      {
        id: "first",
        title: "First video",
        channelTitle: "Test channel",
        thumbnail: "https://example.com/first.jpg",
      },
    ]);
    assert.match(firstPage.nextPage, /^ytf\./);
    assert.equal(Object.keys(firstPage).sort().join(","), "items,nextPage");
    assert.equal(
      Object.keys(firstPage.items[0]).sort().join(","),
      "channelTitle,id,thumbnail,title",
    );

    const nextPage = await searchVideos("karaoke", firstPage.nextPage);

    assert.deepEqual(nextPage.items, [
      {
        id: "second",
        title: "Second video",
        channelTitle: "Test channel",
        thumbnail: "https://example.com/second.jpg",
      },
    ]);
    assert.equal(nextPage.nextPage, undefined);
    assert.equal(requests.length, 3);
    assert.match(requests[2].url, /youtubei\/v1\/search/);
    assert.equal(
      JSON.parse(requests[2].options.body).continuation,
      "continuation-1",
    );
  });
}

test("does not use fallback for unrelated YouTube API errors", async (t) => {
  const originalFetch = globalThis.fetch;
  let requests = 0;
  globalThis.fetch = async () => {
    requests++;
    return makeResponse({
      status: 403,
      body: {
        error: {
          message: "Access denied",
          errors: [{ reason: "forbidden" }],
        },
      },
    });
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  await assert.rejects(searchVideos("karaoke"), /Access denied/);
  assert.equal(requests, 1);
});
