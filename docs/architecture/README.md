# How a card move reaches a teammate

[Walkthrough](walkthrough.html) · [System diagram](overview.svg) · Source snapshot [523a84eb](https://github.com/Bokka-kartik/DevBoard/commit/523a84ebb4cf75dc75f79005d1883af5adc11436)

Select a component to inspect its role and source. **Play** follows each transfer and **Pause** holds its position. With reduced motion enabled, follow the highlighted arrow and the sender and recipient named beneath it.

Open `walkthrough.html` locally from a clone or use **Download raw file** on GitHub. The simulation reads no board data and makes no requests. Pick a path and select a numbered step. **Step** advances once, **Play** toggles playback and **Reset** returns to the first step. Tab reaches the controls and arrow keys change paths.

## One board, two connections

Assume two members have the same board open. [BoardPage](../../frontend/src/pages/BoardPage.tsx) copies the queried columns into local state and subscribes to changes. The [Apollo client](../../frontend/src/apollo/client.ts) sends queries and mutations over HTTP and subscriptions over WebSocket. The [server](../../backend/src/index.ts) uses the same GraphQL schema at `/graphql` for both. It reads the authorization header for HTTP and the connection parameters for subscriptions.

The [client operations](../../frontend/src/graphql/operations.ts) request just `id`, `column` and `order` from `moveCard`. A teammate receives the columns and cards through a separate `boardUpdated` subscription. The [schema](../../backend/src/graphql/schema.ts) defines both operations.

## Three drops

- **Move.** Drag the example card “Write release notes” from To Do into an empty In Progress column. `handleDragOver` previews the move locally. On drop, `handleDragEnd` sends the card ID, destination ID and `toOrder` of 0. The [mutation resolver](../../backend/src/graphql/resolvers.ts) loads the card, checks access to its board and saves the new [card](../../backend/src/models/Card.ts) with order −0.5. It sorts and renumbers the destination, then the source, starting at zero. The [card tests](../../backend/src/__tests__/card.test.ts) check a move to position zero and the remaining source order.
- **Reorder.** Drag the second card above the first in To Do. `handleDragEnd` uses `arrayMove` and sends the same mutation. The resolver renumbers that column once. The source pass only runs when the column IDs differ.
- **Expired login.** Suppose the token expires after the board loads. The [request context](../../backend/src/auth/context.ts) returns no user when verification fails. For an existing card, the [access check](../../backend/src/utils/permissions.ts) raises `UNAUTHENTICATED` before the save. There is no board event for that drop. The drag handler has already changed local state and has no explicit rollback.

## What the other tab receives

After reindexing, the resolver calls [publishBoardUpdated](../../backend/src/graphql/pubsub.ts) with the board ID. In-process PubSub sends that ID on the board’s channel. The [subscription resolver](../../backend/src/graphql/resolvers.ts) checks access when the member subscribes. On an event it loads the board, and the field resolvers fetch sorted columns and cards. The teammate’s `onData` callback replaces local columns with a copy of the result.

The card title and two open tabs are illustrative. Relative links follow the current checkout.
