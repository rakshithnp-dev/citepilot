/* =====================================================================
   CITEPILOT — OFFICIAL BRAND LOGOS + CALM INTERACTIONS
   SVGs sourced verbatim from simple-icons & @lobehub/icons-static-svg
   (also stored in /assets/logos/*.svg). Zero hand-drawn fake icons.
   ===================================================================== */
(function () {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LOGOS = {
    openai: {
      name: 'OpenAI',
      sub: 'ChatGPT & Dots',
      hue: '#111312',
      svg: "<svg viewBox=\"0 0 24 24\" fill-rule=\"evenodd\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>",
    },
    dots: {
      name: 'OpenAI Dots',
      sub: 'Cloud Agent',
      hue: '#111312',
      svg: "<svg viewBox=\"0 0 24 24\" fill-rule=\"evenodd\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>",
    },
    claude: {
      name: 'Claude',
      sub: 'Anthropic',
      hue: '#D97757',
      svg: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z\"/></svg>",
    },
    perplexity: {
      name: 'Perplexity',
      sub: 'AI Search',
      hue: '#1FB8CD',
      svg: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M22.3977 7.0896h-2.3106V.0676l-7.5094 6.3542V.1577h-1.1554v6.1966L4.4904 0v7.0896H1.6023v10.3976h2.8882V24l6.932-6.3591v6.2005h1.1554v-6.0469l6.9318 6.1807v-6.4879h2.8882V7.0896zm-3.4657-4.531v4.531h-5.355l5.355-4.531zm-13.2862.0676 4.8691 4.4634H5.6458V2.6262zM2.7576 16.332V8.245h7.8476l-6.1149 6.1147v1.9723H2.7576zm2.8882 5.0404v-3.8852h.0001v-2.6488l5.7763-5.7764v7.0111l-5.7764 5.2993zm12.7086.0248-5.7766-5.1509V9.0618l5.7766 5.7766v6.5588zm2.8882-5.0652h-1.733v-1.9723L13.3948 8.245h7.8478v8.087z\"/></svg>",
    },
    gemini: {
      name: 'Gemini',
      sub: 'AI Overviews',
      hue: '#4285F4',
      svg: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81\"/></svg>",
    },
    google: {
      name: 'Google-Agent',
      sub: 'Google',
      hue: '#4285F4',
      svg: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z\"/></svg>",
    },
    meta: {
      name: 'Meta Muse',
      sub: 'Meta',
      hue: '#0467DF',
      svg: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z\"/></svg>",
    },
    muse: {
      name: 'Meta Muse',
      sub: 'Meta',
      hue: '#0467DF',
      svg: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z\"/></svg>",
    },
    grok: {
      name: 'Grok Bot',
      sub: 'xAI',
      hue: '#111312',
      svg: "<svg viewBox=\"0 0 24 24\" fill-rule=\"evenodd\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815\"></path></svg>",
    },
    xai: {
      name: 'xAI',
      sub: 'xAI-SearchBot',
      hue: '#111312',
      svg: "<svg viewBox=\"0 0 24 24\" fill-rule=\"evenodd\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M6.469 8.776L16.512 23h-4.464L2.005 8.776H6.47zm-.004 7.9l2.233 3.164L6.467 23H2l4.465-6.324zM22 2.582V23h-3.659V7.764L22 2.582zM22 1l-9.952 14.095-2.233-3.163L17.533 1H22z\"></path></svg>",
    },
    apple: {
      name: 'Apple',
      sub: 'Applebot',
      hue: '#111312',
      svg: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701\"/></svg>",
    },
    cloudflare: {
      name: 'Cloudflare',
      sub: 'Edge WAF',
      hue: '#F38020',
      svg: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5683 13.171 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0645.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727\"/></svg>",
    },
    instinct: {
      name: 'Instinct',
      sub: 'Spear Street',
      hue: '#111312',
      svg: '<img class="official-raster" src="assets/logos/instinct.png" alt="Instinct" />',
    },
    hark: {
      name: 'Hark Agent',
      sub: 'Hark Labs',
      hue: '#111312',
      svg: '<img class="official-raster" src="assets/logos/hark.png" alt="Hark Agent" />',
    },
  };

  window.CITEPILOT_LOGOS = LOGOS;

  /* 1. Seamless Sideways Official Brand & Personal AI Agent Marquee */
  const rowKeys = ['openai', 'claude', 'perplexity', 'gemini', 'meta', 'dots', 'grok', 'google', 'instinct', 'hark', 'apple'];
  const buildLogoRow = () => rowKeys.map((k) => {
    const l = LOGOS[k];
    return '<span class="official-brand-item" style="--brand-hue:' + l.hue + ';">' + l.svg + '<span>' + l.name + '</span></span>';
  }).join('');
  const rowEl = document.getElementById('official-logo-row');
  const rowElB = document.getElementById('official-logo-row-b');
  const rowMarkup = buildLogoRow();
  if (rowEl) rowEl.innerHTML = rowMarkup;
  if (rowElB) rowElB.innerHTML = rowMarkup;

  /* 2. Populate 3-Layer Stack with real official logos */
  const fillLayerLogos = (id, keys) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = keys.map((k) => {
      const l = LOGOS[k];
      return '<span class="agent-logo-box" style="--brand-hue:' + l.hue + ';" title="' + l.name + '">' + l.svg + '</span>';
    }).join('');
  };
  fillLayerLogos('s3d-logos-0', ['openai', 'claude', 'perplexity', 'gemini', 'xai', 'cloudflare']);
  fillLayerLogos('s3d-logos-1', ['openai', 'perplexity', 'gemini', 'claude']);
  fillLayerLogos('s3d-logos-2', ['meta', 'dots', 'grok', 'google', 'instinct', 'hark']);

  /* 3. Footer infra badge (official Cloudflare mark) + Free Tool tab deep-linking */
  const cfMark = document.getElementById('footer-cf-mark');
  if (cfMark) {
    cfMark.innerHTML = LOGOS.cloudflare.svg + ' Cloudflare Edge';
  }
  const openFreeTool = (tool, scroll) => {
    const btn = document.querySelector('.tab-btn[data-tool="' + tool + '"]');
    if (!btn) return;
    btn.click();
    if (scroll) {
      const sec = document.getElementById('tools');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  document.querySelectorAll('[data-open-tool]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const tool = link.dataset.openTool;
      if (!tool || !document.querySelector('.tab-btn[data-tool="' + tool + '"]')) return;
      e.preventDefault();
      openFreeTool(tool, true);
    });
  });
  const initTool = new URLSearchParams(window.location.search).get('tool');
  if (initTool) {
    setTimeout(() => openFreeTool(initTool, window.location.hash === '#tools'), 60);
  }

  /* 4. Quick-Try 1-Click Live Audit Chips */
  document.querySelectorAll('[data-quick-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById('rx-live-url');
      const go = document.getElementById('btn-rx-live-audit');
      if (!input || !go) return;
      input.value = btn.dataset.quickUrl;
      go.click();
    });
  });

  /* 5. Interactive 3-Layer Stack — click any card or button to bring it to the front */
  const SLOT_ORDER = {
    '0': { '0': 'front', '1': 'mid', '2': 'back' },
    '1': { '1': 'front', '2': 'mid', '0': 'back' },
    '2': { '2': 'front', '1': 'mid', '0': 'back' },
  };
  const setLayer = (idx) => {
    const key = String(idx);
    const map = SLOT_ORDER[key] || SLOT_ORDER['2'];
    document.querySelectorAll('.s3d-layer').forEach((el) => {
      const id = el.dataset.layer;
      const active = id === key;
      el.dataset.slot = map[id] || 'back';
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('.s3d-pick').forEach((el) => {
      const active = el.dataset.layerPick === key;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };
  setLayer('2');
  document.querySelectorAll('.s3d-layer').forEach((el) => {
    el.addEventListener('click', () => setLayer(el.dataset.layer));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLayer(el.dataset.layer); }
    });
  });
  document.querySelectorAll('.s3d-pick').forEach((el) => {
    el.addEventListener('click', () => setLayer(el.dataset.layerPick));
  });

  /* 6. Agency ROI Calculator (illustrative only) */
  const roiClients = document.getElementById('roi-clients');
  const roiPrice = document.getElementById('roi-price');
  function updateRoi() {
    if (!roiClients || !roiPrice) return;
    const c = Number(roiClients.value) || 2;
    const p = Number(roiPrice.value) || 497;
    const gross = c * p;
    const monthsCovered = Math.max(1, Math.floor(p / 49));
    document.getElementById('roi-clients-val').textContent = c + ' client' + (c === 1 ? '' : 's');
    document.getElementById('roi-price-val').textContent = '$' + p.toLocaleString();
    document.getElementById('roi-total').textContent = '$' + gross.toLocaleString();
    document.getElementById('roi-note').textContent = 'vs. $49/mo Agency license — 1 audit covers ' + monthsCovered + ' month' + (monthsCovered === 1 ? '' : 's') + '. Illustrative only; not guaranteed income.';
  }
  if (roiClients && roiPrice) {
    roiClients.addEventListener('input', updateRoi);
    roiPrice.addEventListener('input', updateRoi);
    updateRoi();
  }

  /* 7. Minimal 2px Scroll Progress Hairline */
  const progressBar = document.getElementById('scroll-progress');
  function onScroll() {
    if (!progressBar) return;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    progressBar.style.width = pct.toFixed(1) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 8. Billing Toggle Crossfade */
  document.querySelectorAll('.bill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.price-big').forEach((el) => {
        el.classList.add('is-swap');
        setTimeout(() => el.classList.remove('is-swap'), 160);
      });
    });
  });

  /* 9. Subtle Scroll Reveal */
  document.querySelectorAll('.band .section-head, .bench-kpis, .table-card, .tool-card, .showcase-grid, .pricing-grid, .guarantee-bar, .honesty-grid, .faq-list').forEach((el) => {
    el.classList.add('reveal');
  });
  if (prefersReduced || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

  /* 10. Score Counter Tween (MutationObserver on #rx-score-num) */
  if (!prefersReduced) {
    const scoreEl = document.getElementById('rx-score-num');
    let rafId = null;
    let lastVal = Number(scoreEl?.textContent || 0);
    if (scoreEl && 'MutationObserver' in window) {
      const mo = new MutationObserver(() => {
        const target = Number(scoreEl.textContent);
        if (!Number.isFinite(target) || target === lastVal) return;
        const start = lastVal;
        lastVal = target;
        if (rafId) cancelAnimationFrame(rafId);
        mo.disconnect();
        const t0 = performance.now();
        const dur = 360;
        const step = (now) => {
          const k = Math.min(1, (now - t0) / dur);
          const ease = 1 - Math.pow(1 - k, 3);
          scoreEl.textContent = String(Math.round(start + (target - start) * ease));
          if (k < 1) rafId = requestAnimationFrame(step);
          else {
            scoreEl.textContent = String(target);
            mo.observe(scoreEl, { childList: true, characterData: true, subtree: true });
          }
        };
        rafId = requestAnimationFrame(step);
      });
      mo.observe(scoreEl, { childList: true, characterData: true, subtree: true });
    }
  }
})();
