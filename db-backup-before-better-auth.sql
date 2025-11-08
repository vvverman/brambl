--
-- PostgreSQL database dump
--

\restrict 9sAQnROGKkuGwGFOBd23c5xcKJCcNjLq76R0YDDdULnUKi3BmRSaNVa37FkSDlb

-- Dumped from database version 18.0 (Postgres.app)
-- Dumped by pg_dump version 18.0 (Postgres.app)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: verman
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO verman;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: verman
--

COMMENT ON SCHEMA public IS '';


--
-- Name: FollowStatus; Type: TYPE; Schema: public; Owner: verman
--

CREATE TYPE public."FollowStatus" AS ENUM (
    'PENDING',
    'ACCEPTED'
);


ALTER TYPE public."FollowStatus" OWNER TO verman;

--
-- Name: MediaType; Type: TYPE; Schema: public; Owner: verman
--

CREATE TYPE public."MediaType" AS ENUM (
    'IMAGE',
    'VIDEO'
);


ALTER TYPE public."MediaType" OWNER TO verman;

--
-- Name: NotificationType; Type: TYPE; Schema: public; Owner: verman
--

CREATE TYPE public."NotificationType" AS ENUM (
    'LIKE',
    'FOLLOW',
    'COMMENT'
);


ALTER TYPE public."NotificationType" OWNER TO verman;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _ConversationToUser; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public."_ConversationToUser" (
    "conversationId" text NOT NULL,
    "userId" text NOT NULL
);


ALTER TABLE public."_ConversationToUser" OWNER TO verman;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO verman;

--
-- Name: attachments; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.attachments (
    id text NOT NULL,
    "postId" text,
    type public."MediaType" NOT NULL,
    url text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.attachments OWNER TO verman;

--
-- Name: bookmarks; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.bookmarks (
    id text NOT NULL,
    "userId" text NOT NULL,
    "postId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.bookmarks OWNER TO verman;

--
-- Name: comments; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.comments (
    id text NOT NULL,
    content text NOT NULL,
    "userId" text NOT NULL,
    "postId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.comments OWNER TO verman;

--
-- Name: conversations; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.conversations (
    id text NOT NULL,
    name text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.conversations OWNER TO verman;

--
-- Name: follows; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.follows (
    "followerId" text NOT NULL,
    "followingId" text NOT NULL,
    status public."FollowStatus" DEFAULT 'PENDING'::public."FollowStatus" NOT NULL
);


ALTER TABLE public.follows OWNER TO verman;

--
-- Name: global_messages; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.global_messages (
    id text NOT NULL,
    content text NOT NULL,
    "userId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.global_messages OWNER TO verman;

--
-- Name: likes; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.likes (
    "userId" text NOT NULL,
    "postId" text NOT NULL
);


ALTER TABLE public.likes OWNER TO verman;

--
-- Name: messages; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.messages (
    id text NOT NULL,
    content text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "senderId" text NOT NULL,
    "conversationId" text NOT NULL
);


ALTER TABLE public.messages OWNER TO verman;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.notifications (
    id text NOT NULL,
    "recipientId" text NOT NULL,
    "issuerId" text NOT NULL,
    "postId" text,
    type public."NotificationType" NOT NULL,
    read boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.notifications OWNER TO verman;

--
-- Name: posts; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.posts (
    id text NOT NULL,
    content text NOT NULL,
    "userId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.posts OWNER TO verman;

--
-- Name: sessions; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.sessions (
    id text NOT NULL,
    "userId" text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.sessions OWNER TO verman;

--
-- Name: users; Type: TABLE; Schema: public; Owner: verman
--

CREATE TABLE public.users (
    id text NOT NULL,
    username text NOT NULL,
    "displayName" text NOT NULL,
    email text,
    "avatarUrl" text,
    bio text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "googleId" text,
    "passwordHash" text
);


ALTER TABLE public.users OWNER TO verman;

--
-- Data for Name: _ConversationToUser; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public."_ConversationToUser" ("conversationId", "userId") FROM stdin;
cmhnmcx6u00001g5ioll3bmqh	bwf5lxfrcq3kkjke
cmhnmcx6u00001g5ioll3bmqh	wfkwuuvsys65ekzo
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
51e41dfd-3d2a-49b4-b4fb-0033671159b2	9885d699dee6244ec44de9f1318f182653f17d72726701e0210af6b4a75dc180	2025-11-07 21:03:03.766688+03	20200101000000_init		\N	2025-11-07 21:03:03.766688+03	0
c74cd874-3be3-47d4-90bf-0c2391da11a8	390f4e499ad10b04a752d114842d41f50fc3a0b315ee6bc72bdd0d508bf7af37	2025-11-07 21:51:37.868468+03	20251107185137_switch_to_better_auth	\N	\N	2025-11-07 21:51:37.829434+03	1
\.


--
-- Data for Name: attachments; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.attachments (id, "postId", type, url, "createdAt") FROM stdin;
cmhjk8ztd0002wygvz7mgrc6y	cmhjk8ztd0001wygva39ydzrx	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762199768100-01 — the master.png	2025-11-03 19:56:19.153
cmhkjv56l0002c39dzi4q1g9z	cmhkjv56l0001c39dqr8ymlwp	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762259595003-A relaxed man in a stylish office suit sits or sta 3.png	2025-11-04 12:33:19.101
cmhkjvg230005c39dlyst84pe	cmhkjvg230004c39d2m5iqd29	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762259610563-A modern router with two antennццas and glowing indi (1).png	2025-11-04 12:33:33.196
cmhkqoj660002x41lzh1rw5r4	cmhkqoj660001x41lkpchnbym	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762271041884-5tNVAg-CKfo.jpg	2025-11-04 15:44:07.951
cmhkrkbhw0002ov4lt88j4qel	cmhkrkbhw0001ov4lhoxpw15e	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762272530214-01 — the master.png	2025-11-04 16:08:50.996
cmhkrph900005ov4leh21j2kz	cmhkrph900004ov4lk6ovxwhq	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762272770829-53hsfb65htx560g5v47c5trv5x1j9qx8.webp	2025-11-04 16:12:51.733
cmhks14hv0002jycmogkliwuv	cmhks14hv0001jycm8k6rexi5	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762273290964-A horizontal cover in a dark gothic style with a p (1).png	2025-11-04 16:21:55.075
cmhks14hv0003jycmh7g43wz8	cmhks14hv0001jycm8k6rexi5	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762273293395-A horizontal cover in a dark gothic style with a p (2).png	2025-11-04 16:21:55.075
cmhks14hv0004jycm8gffonu8	cmhks14hv0001jycm8k6rexi5	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762273296335-A horizontal cover in a dark gothic style with a p (3).png	2025-11-04 16:21:55.075
cmhks14hv0005jycm6j5rmps2	cmhks14hv0001jycm8k6rexi5	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762273298646-A horizontal cover in a dark gothic style with a p (4).png	2025-11-04 16:21:55.075
cmhks14hv0006jycmtoc85l8w	cmhks14hv0001jycm8k6rexi5	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762273300925-A horizontal cover in a dark gothic style with a p.png	2025-11-04 16:21:55.075
cmhks14hv0007jycmqgo97kmz	cmhks14hv0001jycm8k6rexi5	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762273303396-A horizontal cover in the genre of hard gothic wit (1).png	2025-11-04 16:21:55.075
cmhks14hv0008jycm9tg6wgpq	cmhks14hv0001jycm8k6rexi5	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762273305881-A horizontal cover in the genre of hard gothic wit (2).png	2025-11-04 16:21:55.075
cmhks14hv0009jycm94zr6rn5	cmhks14hv0001jycm8k6rexi5	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762273308221-A horizontal cover in the genre of hard gothic wit.png	2025-11-04 16:21:55.075
cmhks14hv000ajycm67kajuva	cmhks14hv0001jycm8k6rexi5	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762273310638-A horizontal coverww in the genre of hard gothic wit.png	2025-11-04 16:21:55.075
cmhkxu3ur0002ut47galadu3x	cmhkxu3ur0001ut47r1sfckdz	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762283045579-Frame 87612962.png	2025-11-04 19:04:25.347
cmhkxu3ur0003ut477vvy2mwu	cmhkxu3ur0001ut47r1sfckdz	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762283047595-Frame 87612964.png	2025-11-04 19:04:25.347
cmhkxu3ur0004ut47kahr2e5b	cmhkxu3ur0001ut47r1sfckdz	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762283049240-Frame 87612965.png	2025-11-04 19:04:25.347
cmhkxu3ur0005ut47yyl6tck4	cmhkxu3ur0001ut47r1sfckdz	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762283051475-Frame 87612967.png	2025-11-04 19:04:25.347
cmhkxu3ur0006ut471n48gfhb	cmhkxu3ur0001ut47r1sfckdz	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762283053596-Frame 87612968.png	2025-11-04 19:04:25.347
cmhkxu3ur0007ut47b9a256pu	cmhkxu3ur0001ut47r1sfckdz	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762283056593-Frame 87612969.png	2025-11-04 19:04:25.347
cmhkxu3ur0008ut472pv6xz9e	cmhkxu3ur0001ut47r1sfckdz	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762283059185-Frame 87612970.png	2025-11-04 19:04:25.347
cmhkxu3ur0009ut47mq67juqq	cmhkxu3ur0001ut47r1sfckdz	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762283061477-Frame 87612971.png	2025-11-04 19:04:25.347
cmhm3eunv0002f2ut80i7r9cy	cmhm3eunv0001f2ut6gtcd1sa	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762352895561-Deadpool in a gold shiny spacesuit hugs President  (3) 3@2x.png	2025-11-05 14:28:17.468
cmhm3rs160002ycys2fefatm8	cmhm3rs160001ycysz5aukcnt	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762353498362-Deadpool in a gold shiny spacesuit hugs President  (3) 3@2x.png	2025-11-05 14:38:20.586
cmhm3ugw80002ne8xapb51e0u	cmhm3ugw80001ne8xymppajbm	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762353623997-Deadpool in a gold shiny spacesuit hugs President  (3) 3.png	2025-11-05 14:40:26.121
cmhm40l420009ne8xu7qc3pid	cmhm40l420008ne8xxl1c3l89	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762353909626-Deadpool in a gold shiny spacesuit hugs President  (3) 3@2x.png	2025-11-05 14:45:11.522
cmhm4665o000gne8xt5kr8u3b	cmhm4665o000fne8x0mmn81y2	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762354167293-Deadpool in a gold shiny spacesuit hugs President  (3) 2.png	2025-11-05 14:49:32.076
cmhma3iip000210u3v1l7mh44	cmhma3iip000110u3oke82o8h	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762364124630-1_1.png	2025-11-05 17:35:25.825
cmhma3sdp000510u3a8oilyto	cmhma3sdp000410u3po7h74dx	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762364137673-4_3.png	2025-11-05 17:35:38.606
cmhma3y2e000810u33zspmv5p	cmhma3y2e000710u3lnqgyddt	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762364145172-3_4.png	2025-11-05 17:35:45.974
cmhmae295000b10u3lyntq5sz	cmhmae295000a10u35pksfilo	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762364615930-1_1.png	2025-11-05 17:43:37.961
cmhmae295000c10u3s4ag4jf2	cmhmae295000a10u35pksfilo	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762364616244-4_3.png	2025-11-05 17:43:37.961
cmhmae295000d10u3xd6cbbsu	cmhmae295000a10u35pksfilo	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762364616460-3_4.png	2025-11-05 17:43:37.961
cmhmael63000g10u36358k20y	cmhmael63000f10u3sa3mqh67	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762364641477-4_3.png	2025-11-05 17:44:02.476
cmhmael63000h10u36c0mxc2r	cmhmael63000f10u3sa3mqh67	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762364641697-1_1.png	2025-11-05 17:44:02.476
cmhmcja320002k3g44410t3pq	cmhmcja320001k3g499w3d6he	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762368215967-уцйуйцуйцу.png	2025-11-05 18:43:40.623
cmhmcja320003k3g4dmumrjhg	cmhmcja320001k3g499w3d6he	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762368216480-Deadpool in a gold shiny spacesuit hugs President  (3) 3.png	2025-11-05 18:43:40.623
cmhmcja320004k3g4nh83g1iu	cmhmcja320001k3g499w3d6he	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762368217493-1_1.png	2025-11-05 18:43:40.623
cmhmcja320005k3g4nrpyqxoj	cmhmcja320001k3g499w3d6he	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762368217614-3_4.png	2025-11-05 18:43:40.623
cmhmcja320006k3g4shu27ixe	cmhmcja320001k3g499w3d6he	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762368217860-Deadpool in a gold shiny spacesuit hugs President  (3) 3@2x.png	2025-11-05 18:43:40.623
cmhmcja320007k3g4kqms23fb	cmhmcja320001k3g499w3d6he	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762368218281-4_3.png	2025-11-05 18:43:40.623
cmhnjo9jt0002zq6r3kzitete	\N	IMAGE	https://hb.bizmrg.com/brambl/uploads/1762440665524-1_1.png	2025-11-06 14:51:16.697
\.


--
-- Data for Name: bookmarks; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.bookmarks (id, "userId", "postId", "createdAt") FROM stdin;
\.


--
-- Data for Name: comments; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.comments (id, content, "userId", "postId", "createdAt") FROM stdin;
cmhknpozj0001unxt3pksa3c7	Сайт рыбатекст поможет дизайнеру, верстальщику, вебмастеру сгенерировать несколько абзацев более менее осмысленного текста рыбы на русском языке, а начинающему оратору отточить навык публичных выступлений в домашних условиях. При создании генератора мы использовали небезизвестный универсальный код речей. Текст генерируется абзацами случайным образом от двух до десяти предложений в абзаце, что позволяет сделать текст более привлекательным и живым для визуально-слухового восприятия.	wfkwuuvsys65ekzo	cmhkjvg230004c39d2m5iqd29	2025-11-04 14:21:03.295
cmhknptqb0003unxtys7j7mck	По своей сути рыбатекст является альтернативой традиционному lorem ipsum, который вызывает у некторых людей недоумение при попытках прочитать рыбу текст. В отличии от lorem ipsum, текст рыба на русском языке наполнит любой макет непонятным смыслом и придаст неповторимый колорит советских времен.	wfkwuuvsys65ekzo	cmhkjvg230004c39d2m5iqd29	2025-11-04 14:21:09.443
cmhknt7790005unxtqu4lf3q6	Идейные соображения высшего порядка, а также консультация с широким активом представляет собой интересный эксперимент проверки позиций, занимаемых участниками в отношении поставленных задач. Значимость этих проблем настолько очевидна, что рамки и место обучения кадров обеспечивает широкому кругу (специалистов) участие в формировании систем массового участия.	wfkwuuvsys65ekzo	cmhkjvg230004c39d2m5iqd29	2025-11-04 14:23:46.87
cmhkntc0w0007unxtr0zpvnji	Значимость этих проблем настолько очевидна, что реализация намеченных плановых заданий представляет собой интересный эксперимент проверки системы обучения кадров, соответствует насущным потребностям. Задача организации, в особенности же укрепление и развитие структуры способствует подготовки и реализации новых предложений. Не следует, однако забывать, что консультация с широким активом играет важную роль в формировании новых предложений.	wfkwuuvsys65ekzo	cmhkjvg230004c39d2m5iqd29	2025-11-04 14:23:53.12
cmhkntij30009unxtejr1qnlk	Сайт рыбатекст поможет дизайнеру, верстальщику, вебмастеру сгенерировать несколько абзацев более менее осмысленного текста рыбы на русском языке, а начинающему оратору отточить навык публичных выступлений в домашних условиях. При создании генератора мы использовали небезизвестный универсальный код речей. Текст генерируется абзацами случайным образом от двух до десяти предложений в абзаце, что позволяет сделать текст более привлекательным и живым для визуально-слухового восприятия.	wfkwuuvsys65ekzo	cmhkjvg230004c39d2m5iqd29	2025-11-04 14:24:01.552
cmhkoo5vi000136p00g4yvvsp	Сайт рыбатекст поможет дизайнеру, верстальщику, вебмастеру сгенерировать несколько абзацев более менее осмысленного текста рыбы на русском языке, а начинающему оратору отточить навык публичных выступлений в домашних условиях. При создании генератора мы использовали небезизвестный универсальный код речей. Текст генерируется абзацами случайным образом от двух до десяти предложений в абзаце, что позволяет сделать текст более привлекательным и живым для визуально-слухового восприятия.	wfkwuuvsys65ekzo	cmhkjvg230004c39d2m5iqd29	2025-11-04 14:47:51.486
cmhkop9r5000336p04i2ninrq	test	wfkwuuvsys65ekzo	cmhkjvg230004c39d2m5iqd29	2025-11-04 14:48:43.169
cmhkpx16400014wqdd5azwhy7	Сайт рыбатекст поможет дизайнеру, верстальщику, вебмастеру сгенерировать несколько абзацев более менее осмысленного текста рыбы на русском языке, а начинающему оратору отточить навык публичных выступлений в домашних условиях. При создании генератора мы использовали небезизвестный универсальный код речей. Текст генерируется абзацами случайным образом от двух до десяти предложений в абзаце, что позволяет сделать текст более привлекательным и живым для визуально-слухового восприятия.	wfkwuuvsys65ekzo	cmhkjvg230004c39d2m5iqd29	2025-11-04 15:22:44.909
cmhkqpnib0004x41l9s2pnpob	Идейные соображения высшего порядка, а также консультация с широким активом представляет собой интересный эксперимент проверки позиций, занимаемых участниками в отношении поставленных задач. Значимость этих проблем настолько очевидна, что рамки и место обучения кадров обеспечивает широкому кругу (специалистов) участие в формировании систем массового участия.	wfkwuuvsys65ekzo	cmhkqoj660001x41lkpchnbym	2025-11-04 15:45:00.228
cmhkqpp8l0006x41lr2zcae91	Идейные соображения высшего порядка, а также консультация с широким активом представляет собой интересный эксперимент проверки позиций, занимаемых участниками в отношении поставленных задач. Значимость этих проблем настолько очевидна, что рамки и место обучения кадров обеспечивает широкому кругу (специалистов) участие в формировании систем массового участия.	wfkwuuvsys65ekzo	cmhkqoj660001x41lkpchnbym	2025-11-04 15:45:02.47
cmhkqprsd0008x41l0kw1m80r	Идейные соображения высшего порядка, а также консультация с широким активом представляет собой интересный эксперимент проверки позиций, занимаемых участниками в отношении поставленных задач. Значимость этих проблем настолько очевидна, что рамки и место обучения кадров обеспечивает широкому кругу (специалистов) участие в формировании систем массового участия.	wfkwuuvsys65ekzo	cmhkqoj660001x41lkpchnbym	2025-11-04 15:45:05.773
cmhllei6m000113eqpwh87hnt	Идейные соображения высшего порядка, а также реализация намеченных плановых заданий играет важную роль в формировании позиций, занимаемых участниками в отношении поставленных задач. С другой стороны рамки и место обучения кадров позволяет выполнять важные задания по разработке новых предложений. Разнообразный и богатый опыт рамки и место обучения кадров играет важную роль в формировании направлений прогрессивного развития.	wfkwuuvsys65ekzo	cmhkxu3ur0001ut47r1sfckdz	2025-11-05 06:04:08.207
cmhllemkx000313equxx83v4c	Сайт рыбатекст поможет дизайнеру, верстальщику, вебмастеру сгенерировать несколько абзацев более менее осмысленного текста рыбы на русском языке, а начинающему оратору отточить навык публичных выступлений в домашних условиях. При создании генератора мы использовали небезизвестный универсальный код речей. Текст генерируется абзацами случайным образом от двух до десяти предложений в абзаце, что позволяет сделать текст более привлекательным и живым для визуально-слухового восприятия.	wfkwuuvsys65ekzo	cmhkxu3ur0001ut47r1sfckdz	2025-11-05 06:04:13.906
cmhlmw2ao0001d5s3g8foytwj	test	wfkwuuvsys65ekzo	cmhks14hv0001jycm8k6rexi5	2025-11-05 06:45:47.04
cmhlmw5240003d5s3w66p1nbq	test	wfkwuuvsys65ekzo	cmhks14hv0001jycm8k6rexi5	2025-11-05 06:45:50.62
cmhlmw7s20005d5s3dzsu43yf	test 3	wfkwuuvsys65ekzo	cmhks14hv0001jycm8k6rexi5	2025-11-05 06:45:54.146
cmhlo2fnl0001cad6gstbit6f	еуые	wfkwuuvsys65ekzo	cmhkrph900004ov4lk6ovxwhq	2025-11-05 07:18:43.905
cmhlo2ho00003cad6czqn1vns	пврфыопв	wfkwuuvsys65ekzo	cmhkrph900004ov4lk6ovxwhq	2025-11-05 07:18:46.512
cmhm3wcem0004ne8xo81zgmyl	test	wfkwuuvsys65ekzo	cmhm3ugw80001ne8xymppajbm	2025-11-05 14:41:53.614
cmhm3we280006ne8xpapmrid3	test]	wfkwuuvsys65ekzo	cmhm3ugw80001ne8xymppajbm	2025-11-05 14:41:55.761
cmhm40zkt000bne8xd1el4klj	С другой стороны рамки и место обучения кадров позволяет выполнять важные задания по разработке новых предложений. Разнообразный и богатый опыт рамки и место обучения кадров играет важную роль в формировании направлений прогрессивного развития.  Attachment	wfkwuuvsys65ekzo	cmhm40l420008ne8xxl1c3l89	2025-11-05 14:45:30.269
cmhm412xl000dne8x1yz35oms	Идейные соображения высшего порядка, а также реализация намеченных плановых заданий играет важную роль в	wfkwuuvsys65ekzo	cmhm40l420008ne8xxl1c3l89	2025-11-05 14:45:34.617
cmhmb01t6000129vhysiqoj3z	test	wfkwuuvsys65ekzo	cmhmael63000f10u3sa3mqh67	2025-11-05 18:00:43.819
cmhmgftvg0001r7hpjl9tqve7	#test	wfkwuuvsys65ekzo	cmhmcja320001k3g499w3d6he	2025-11-05 20:32:58.108
cmhnvtc7a0001kupkiduru2aw	#test	wfkwuuvsys65ekzo	cmhmcja320001k3g499w3d6he	2025-11-06 20:31:08.807
cmhnvxj3h0001t8id86nspil6	#test	wfkwuuvsys65ekzo	cmhmgg4po0003r7hpg1v0c9ve	2025-11-06 20:34:24.365
cmhnw6av2000113os7147lgx8	#vrmn	wfkwuuvsys65ekzo	cmhmcja320001k3g499w3d6he	2025-11-06 20:41:13.598
\.


--
-- Data for Name: conversations; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.conversations (id, name, "createdAt", "updatedAt") FROM stdin;
cmhnmcx6u00001g5ioll3bmqh	\N	2025-11-06 16:06:26.31	2025-11-06 16:06:26.31
\.


--
-- Data for Name: follows; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.follows ("followerId", "followingId", status) FROM stdin;
\.


--
-- Data for Name: global_messages; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.global_messages (id, content, "userId", "createdAt") FROM stdin;
cmhkbz89600017m392wagzl3m	тест	wfkwuuvsys65ekzo	2025-11-04 08:52:32.778
cmhlm5ztz0001q3il4hwcgq7u	test 3	wfkwuuvsys65ekzo	2025-11-05 06:25:30.791
cmhlm6mdd0003q3ilanrrr5wy	Сайт рыбатекст поможет дизайнеру, верстальщику, вебмастеру сгенерировать несколько абзацев более менее осмысленного текста рыбы на русском языке, а начинающему оратору отточить навык публичных выступлений в домашних условиях. При создании генератора мы использовали небезизвестный универсальный код речей. Текст генерируется абзацами случайным образом от двух до десяти предложений в абзаце, что позволяет сделать текст более привлекательным и живым для визуально-слухового восприятия.	wfkwuuvsys65ekzo	2025-11-05 06:26:00.001
cmhlm6na90005q3il2xfz4sxo	Сайт рыбатекст поможет дизайнеру, верстальщику, вебмастеру сгенерировать несколько абзацев более менее осмысленного текста рыбы на русском языке, а начинающему оратору отточить навык публичных выступлений в домашних условиях. При создании генератора мы использовали небезизвестный универсальный код речей. Текст генерируется абзацами случайным образом от двух до десяти предложений в абзаце, что позволяет сделать текст более привлекательным и живым для визуально-слухового восприятия.	wfkwuuvsys65ekzo	2025-11-05 06:26:01.186
cmhlm6o1d0007q3ilfy2tf7f0	Сайт рыбатекст поможет дизайнеру, верстальщику, вебмастеру сгенерировать несколько абзацев более менее осмысленного текста рыбы на русском языке, а начинающему оратору отточить навык публичных выступлений в домашних условиях. При создании генератора мы использовали небезизвестный универсальный код речей. Текст генерируется абзацами случайным образом от двух до десяти предложений в абзаце, что позволяет сделать текст более привлекательным и живым для визуально-слухового восприятия.	wfkwuuvsys65ekzo	2025-11-05 06:26:02.162
cmhlmbkv40001d11pn0m6m51b	test	wfkwuuvsys65ekzo	2025-11-05 06:29:51.329
cmhlmboh10003d11pbr6k25sl	test 2	wfkwuuvsys65ekzo	2025-11-05 06:29:56.006
cmhnvxnal0003t8idsoz0gaw4	#test	wfkwuuvsys65ekzo	2025-11-06 20:34:29.806
\.


--
-- Data for Name: likes; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.likes ("userId", "postId") FROM stdin;
wfkwuuvsys65ekzo	cmhkjvg230004c39d2m5iqd29
wfkwuuvsys65ekzo	cmhkjv56l0001c39dqr8ymlwp
wfkwuuvsys65ekzo	cmhks14hv0001jycm8k6rexi5
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.messages (id, content, "createdAt", "updatedAt", "senderId", "conversationId") FROM stdin;
cmhnmd3of00021g5ix0i7kybv	test	2025-11-06 16:06:34.719	2025-11-06 16:06:34.719	bwf5lxfrcq3kkjke	cmhnmcx6u00001g5ioll3bmqh
cmhnmd7c500041g5ilvnz9ajs	test	2025-11-06 16:06:39.461	2025-11-06 16:06:39.461	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnmdaqa00061g5ir5muvwxd	test	2025-11-06 16:06:43.858	2025-11-06 16:06:43.858	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnmkqx70001obmyt6uaiqwo	фывааывыв	2025-11-06 16:12:31.435	2025-11-06 16:12:31.435	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnmkrwu0003obmygkitn2vc	фывааывыв	2025-11-06 16:12:32.718	2025-11-06 16:12:32.718	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnmksx20005obmyspqk034q	фывааывыв	2025-11-06 16:12:34.023	2025-11-06 16:12:34.023	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnmkxs20007obmyjxgtei3d	фывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывыв	2025-11-06 16:12:40.322	2025-11-06 16:12:40.322	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnmkz880009obmyyl8q3129	фывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывыв	2025-11-06 16:12:42.2	2025-11-06 16:12:42.2	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnml08e000bobmy2ls0vqdk	фывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывыв	2025-11-06 16:12:43.503	2025-11-06 16:12:43.503	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnml172000dobmyoqqwp1pu	фывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывыв	2025-11-06 16:12:44.75	2025-11-06 16:12:44.75	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnml2cn000fobmyqalxzq5o	фывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывыв	2025-11-06 16:12:46.247	2025-11-06 16:12:46.247	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnml3c1000hobmy0jl93i6e	фывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывыв	2025-11-06 16:12:47.522	2025-11-06 16:12:47.522	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnml491000jobmyldnonop5	фывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывыв	2025-11-06 16:12:48.71	2025-11-06 16:12:48.71	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnml5a2000lobmyazruv9sw	фывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывывфывааывыв	2025-11-06 16:12:50.042	2025-11-06 16:12:50.042	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnrbwwg00015co6ywyeiyt8	test	2025-11-06 18:25:37.36	2025-11-06 18:25:37.36	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnrc60k00035co6unx5zlbu	test	2025-11-06 18:25:49.173	2025-11-06 18:25:49.173	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhnrc97l00055co69pq7k61h	test	2025-11-06 18:25:53.314	2025-11-06 18:25:53.314	bwf5lxfrcq3kkjke	cmhnmcx6u00001g5ioll3bmqh
cmhnsx0nx0001cpjq1k7twbpu	test	2025-11-06 19:10:01.629	2025-11-06 19:10:01.629	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
cmhp6px9m0001dr3boaey088c	test	2025-11-07 18:24:11.434	2025-11-07 18:24:11.434	wfkwuuvsys65ekzo	cmhnmcx6u00001g5ioll3bmqh
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.notifications (id, "recipientId", "issuerId", "postId", type, read, "createdAt") FROM stdin;
\.


--
-- Data for Name: posts; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.posts (id, content, "userId", "createdAt") FROM stdin;
cmhjk8ztd0001wygva39ydzrx	текст \nтекст \nтекст \nтекст \nтекст \nтекст \nтекст \nтекст \nтекст	wfkwuuvsys65ekzo	2025-11-03 19:56:19.153
cmhkjv56l0001c39dqr8ymlwp	test	wfkwuuvsys65ekzo	2025-11-04 12:33:19.101
cmhkjvg230004c39d2m5iqd29	test	wfkwuuvsys65ekzo	2025-11-04 12:33:33.196
cmhkqoj660001x41lkpchnbym	Идейные соображения высшего порядка, а также консультация с широким активом представляет собой интересный эксперимент проверки позиций, занимаемых участниками в отношении поставленных задач. Значимость этих проблем настолько очевидна, что рамки и место обучения кадров обеспечивает широкому кругу (специалистов) участие в формировании систем массового участия.	wfkwuuvsys65ekzo	2025-11-04 15:44:07.951
cmhkrkbhw0001ov4lhoxpw15e	Идейные соображения высшего порядка, а также консультация с широким активом представляет собой интересный эксперимент проверки позиций, занимаемых участниками в отношении поставленных задач. Значимость этих проблем настолько очевидна, что рамки и место обучения кадров обеспечивает широкому кругу (специалистов) участие в формировании систем массового участия.Идейные соображения высшего порядка, а также консультация с широким активом представляет собой интересный эксперимент проверки позиций, занимаемых участниками в отношении поставленных задач. Значимость этих проблем настолько очевидна, что рамки и место обучения кадров обеспечивает широкому кругу (специалистов) участие в формировании систем массового участия.Идейные соображения высшего порядка, а также консультация с широким активом представляет собой интересный эксперимент проверки позиций, занимаемых участниками в отношении поставленных задач. Значимость этих проблем настолько очевидна, что рамки и место обучения кадров обеспечивает широкому кругу (специалистов) участие в формировании систем массового участия.	wfkwuuvsys65ekzo	2025-11-04 16:08:50.996
cmhkrph900004ov4lk6ovxwhq	verman@iMac-verman-2 BRAMBL % python3 << 'PYEOF'\nwith open("./src/components/posts/editor/PostEditor.tsx", 'r') as f:\n    content = f.read()\n# Заменяем счётчик на условный с красным цветом\nold_counter = '''        <div className="text-xs text-muted-foreground">\n          {input.length} из 666 символов\n        </div>'''\nnew_counter = '''        <div className=text-xs ${input.length > 666 ? "text-destructive" : "text-muted-foreground"}}>\n          {input.length} из 666 символов\n        </div>'''\ncontent = content.replace(old_counter,	wfkwuuvsys65ekzo	2025-11-04 16:12:51.733
cmhks14hv0001jycm8k6rexi5		wfkwuuvsys65ekzo	2025-11-04 16:21:55.075
cmhkxu3ur0001ut47r1sfckdz		wfkwuuvsys65ekzo	2025-11-04 19:04:25.347
cmhm3eunv0001f2ut6gtcd1sa		wfkwuuvsys65ekzo	2025-11-05 14:28:17.468
cmhm3rs160001ycysz5aukcnt		wfkwuuvsys65ekzo	2025-11-05 14:38:20.586
cmhm3ugw80001ne8xymppajbm	вцвцв	wfkwuuvsys65ekzo	2025-11-05 14:40:26.121
cmhm40l420008ne8xxl1c3l89	Идейные соображения высшего порядка, а также реализация намеченных плановых заданий играет важную роль в формировании позиций, занимаемых участниками в отношении поставленных задач. С другой стороны рамки и место обучения кадров позволяет выполнять важные задания по разработке новых предложений. Разнообразный и богатый опыт рамки и место обучения кадров играет важную роль в формировании направлений прогрессивного развития.	wfkwuuvsys65ekzo	2025-11-05 14:45:11.522
cmhm4665o000fne8x0mmn81y2	9-16	wfkwuuvsys65ekzo	2025-11-05 14:49:32.076
cmhma3iip000110u3oke82o8h		wfkwuuvsys65ekzo	2025-11-05 17:35:25.825
cmhma3sdp000410u3po7h74dx		wfkwuuvsys65ekzo	2025-11-05 17:35:38.606
cmhma3y2e000710u3lnqgyddt		wfkwuuvsys65ekzo	2025-11-05 17:35:45.974
cmhmae295000a10u35pksfilo		wfkwuuvsys65ekzo	2025-11-05 17:43:37.961
cmhmael63000f10u3sa3mqh67		wfkwuuvsys65ekzo	2025-11-05 17:44:02.476
cmhmcja320001k3g499w3d6he	вцвфцвцфв	wfkwuuvsys65ekzo	2025-11-05 18:43:40.623
cmhmgg4po0003r7hpg1v0c9ve	#test	wfkwuuvsys65ekzo	2025-11-05 20:33:12.157
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.sessions (id, "userId", "expiresAt") FROM stdin;
hqwypnpqgfo5eaztp5bog6ljkaewl4scpz73msdf	bt767ljwsrsjnmhy	2025-12-07 19:53:01.685
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: verman
--

COPY public.users (id, username, "displayName", email, "avatarUrl", bio, "createdAt", "googleId", "passwordHash") FROM stdin;
bwf5lxfrcq3kkjke	test555	test555	verman@bk.ru	\N	\N	2025-11-06 15:28:04.921	\N	\N
wfkwuuvsys65ekzo	vyacheslav-verman-wfkw	Vyacheslav V. Verman	\N	\N	1st Narrative Ai Artist (vrmn.ru) & Vibe Designer (be.net/verman). Russia. Moscow. \n	2025-11-03 16:46:33.926	\N	\N
bt767ljwsrsjnmhy	vyacheslav-verman-bt76	Vyacheslav Verman	\N	\N	\N	2025-11-07 19:46:19.861	110099435019289215024	\N
\.


--
-- Name: _ConversationToUser _ConversationToUser_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public."_ConversationToUser"
    ADD CONSTRAINT "_ConversationToUser_pkey" PRIMARY KEY ("conversationId", "userId");


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: attachments attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.attachments
    ADD CONSTRAINT attachments_pkey PRIMARY KEY (id);


--
-- Name: bookmarks bookmarks_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_pkey PRIMARY KEY (id);


--
-- Name: comments comments_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_pkey PRIMARY KEY (id);


--
-- Name: conversations conversations_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_pkey PRIMARY KEY (id);


--
-- Name: global_messages global_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.global_messages
    ADD CONSTRAINT global_messages_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: posts posts_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: bookmarks_userId_postId_key; Type: INDEX; Schema: public; Owner: verman
--

CREATE UNIQUE INDEX "bookmarks_userId_postId_key" ON public.bookmarks USING btree ("userId", "postId");


--
-- Name: follows_followerId_followingId_key; Type: INDEX; Schema: public; Owner: verman
--

CREATE UNIQUE INDEX "follows_followerId_followingId_key" ON public.follows USING btree ("followerId", "followingId");


--
-- Name: likes_userId_postId_key; Type: INDEX; Schema: public; Owner: verman
--

CREATE UNIQUE INDEX "likes_userId_postId_key" ON public.likes USING btree ("userId", "postId");


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: verman
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: users_googleId_key; Type: INDEX; Schema: public; Owner: verman
--

CREATE UNIQUE INDEX "users_googleId_key" ON public.users USING btree ("googleId");


--
-- Name: users_username_key; Type: INDEX; Schema: public; Owner: verman
--

CREATE UNIQUE INDEX users_username_key ON public.users USING btree (username);


--
-- Name: _ConversationToUser _ConversationToUser_conversationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public."_ConversationToUser"
    ADD CONSTRAINT "_ConversationToUser_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES public.conversations(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: _ConversationToUser _ConversationToUser_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public."_ConversationToUser"
    ADD CONSTRAINT "_ConversationToUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: attachments attachments_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.attachments
    ADD CONSTRAINT "attachments_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: bookmarks bookmarks_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT "bookmarks_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: bookmarks bookmarks_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT "bookmarks_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: comments comments_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT "comments_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: comments comments_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT "comments_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: follows follows_followerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT "follows_followerId_fkey" FOREIGN KEY ("followerId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: follows follows_followingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT "follows_followingId_fkey" FOREIGN KEY ("followingId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: global_messages global_messages_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.global_messages
    ADD CONSTRAINT "global_messages_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: likes likes_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.likes
    ADD CONSTRAINT "likes_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: likes likes_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.likes
    ADD CONSTRAINT "likes_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: messages messages_conversationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT "messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES public.conversations(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: messages messages_senderId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT "messages_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notifications notifications_issuerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "notifications_issuerId_fkey" FOREIGN KEY ("issuerId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notifications notifications_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "notifications_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notifications notifications_recipientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "notifications_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: posts posts_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT "posts_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: sessions sessions_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: verman
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: verman
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict 9sAQnROGKkuGwGFOBd23c5xcKJCcNjLq76R0YDDdULnUKi3BmRSaNVa37FkSDlb

