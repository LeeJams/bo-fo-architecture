import type { Illustration } from "./drawing";
import { clean, layered, hexagonal, microservices } from "./backend/foundations";
import { atomicDesign, streamingSsr } from "./frontend/examples";
import { onion, verticalSlice, ddd, modular } from "./backend/domain";
import { monolith, modularMonolith, soa, serverless, microkernel } from "./backend/deployment";
import { requestResponse, eventDriven, messageQueue, pipeline } from "./backend/messaging";
import { cqrs, eventSourcing, saga } from "./backend/data";
import { bff, apiGateway, threeTier } from "./backend/boundaries";
import { componentBased, presentationalContainer, liftingState } from "./frontend/components";
import { flux, centralStore, serverState, reactivity } from "./frontend/state";
import { csrSpa, ssr, staticRendering, incrementalRegeneration } from "./frontend/rendering";
import { serverComponents, islands, progressiveEnhancement } from "./frontend/delivery";
import {
  featureSliced,
  serviceDi,
  monorepo,
  microFrontends,
  moduleFederation,
} from "./frontend/organization";
import { offlineFirst } from "./frontend/offline";

export const illustrations: Partial<Record<string, Illustration>> = {
  layered,
  hexagonal,
  clean,
  onion,
  "vertical-slice": verticalSlice,
  ddd,
  modular,
  monolith,
  "modular-monolith": modularMonolith,
  microservices,
  soa,
  serverless,
  microkernel,
  "request-response": requestResponse,
  "event-driven": eventDriven,
  "message-queue": messageQueue,
  pipeline,
  cqrs,
  "event-sourcing": eventSourcing,
  saga,
  bff,
  "api-gateway": apiGateway,
  "three-tier": threeTier,
  "component-based": componentBased,
  "presentational-container": presentationalContainer,
  "atomic-design": atomicDesign,
  "lifting-state": liftingState,
  flux,
  "central-store": centralStore,
  "server-state": serverState,
  reactivity,
  "csr-spa": csrSpa,
  ssr,
  "static-rendering": staticRendering,
  "incremental-regeneration": incrementalRegeneration,
  "streaming-ssr": streamingSsr,
  "server-components": serverComponents,
  islands,
  "progressive-enhancement": progressiveEnhancement,
  "feature-sliced": featureSliced,
  "service-di": serviceDi,
  monorepo,
  "micro-frontends": microFrontends,
  "module-federation": moduleFederation,
  "offline-first": offlineFirst,
};
