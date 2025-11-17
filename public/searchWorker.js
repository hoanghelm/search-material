importScripts('https://cdn.jsdelivr.net/npm/fuse.js@6.6.2/dist/fuse.min.js');

let fuse = null;

self.onmessage = function (e) {
  const { type, data } = e.data;

  switch (type) {
    case 'INIT_FUSE':
      try {
        const options = {
          keys: [
            { name: 'itemCode', weight: 3 },
            { name: 'description', weight: 2 },
            { name: 'descriptionDetails', weight: 1 }
          ],
          threshold: 0.5,
          distance: 200,
          minMatchCharLength: 1,
          ignoreLocation: true,
          includeScore: true,
          includeMatches: true,
          useExtendedSearch: false
        };

        fuse = new Fuse(data.items, options);

        self.postMessage({
          type: 'INIT_COMPLETE'
        });
      } catch (error) {
        self.postMessage({
          type: 'SEARCH_ERROR',
          error: error.message
        });
      }
      break;

    case 'SEARCH':
      try {
        const startTime = performance.now();
        const { query, limit } = data;

        if (!fuse) {
          self.postMessage({
            type: 'SEARCH_ERROR',
            error: 'Fuse not initialized'
          });
          return;
        }

        const fuseResults = fuse.search(query);

        const results = fuseResults.slice(0, limit).map(result => {
          const matchType = result.matches && result.matches.length > 0
            ? result.matches[0].key
            : 'description';

          return {
            item: result.item,
            score: result.score,
            matchType: matchType,
            hierarchy: [result.item.sheetName]
          };
        });

        const endTime = performance.now();

        self.postMessage({
          type: 'SEARCH_COMPLETE',
          results: results,
          searchTime: endTime - startTime
        });
      } catch (error) {
        self.postMessage({
          type: 'SEARCH_ERROR',
          error: error.message
        });
      }
      break;

    default:
      self.postMessage({
        type: 'UNKNOWN_COMMAND',
        error: 'Unknown command: ' + type
      });
  }
};