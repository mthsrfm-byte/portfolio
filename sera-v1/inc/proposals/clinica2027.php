<?php
/**
 * Proposal data: Projeto Clínica 2027 · identidade, site e presença no Google (pt-BR).
 *
 * A generic proposal for a medical clinic that has no name yet (first lead: fonoaudiologia and
 * otorrinolaringologia, referred by family). Three packages; the client picks one when accepting,
 * and the server records that package's terms (never prices sent by the browser).
 * Prices already include the 10% referral discount ('listCents' is the full price).
 * Any change to prices, payment terms or scope wording needs a new 'version'.
 *
 * The access code is NOT here. It is set in wp-admin (Ferramentas › Propostas) or in wp-config.php
 * as SERA_PROPOSAL_PIN_CLINICA2027.
 *
 * @package Sera
 */

defined( 'ABSPATH' ) || exit;

return array(
	'id'        => 'clinica-2027',
	'version'   => '1',
	'lang'      => 'pt',
	'timezone'  => 'America/Sao_Paulo',
	'issued'    => '2026-12-04', // Date the link is sent. Open for 'validDays' days after it.
	'validDays' => 15,
	'slugs'     => array( 'clinica-2027', 'clinica2027' ),
	'client'    => 'Projeto Clínica 2027',
	'contact'   => array(
		'first' => '',
		'name'  => '',
		'email' => '',
	),
	'terms'     => array(
		'offer'                     => 'Identidade, site e Google',
		'currency'                  => 'BRL',
		'discountPercent'           => 10,
		'packages'                  => array(
			array(
				'id'                => 'essencial',
				'name'              => 'Essencial',
				'listCents'         => 320000,
				'amountCents'       => 288000,
				'installments'      => array( 96000, 96000, 96000 ),
				'depositCents'      => 96000,
				'finalPaymentCents' => 192000,
				'scope'             => 'Site completo no modelo da Clínica Andrade & Sadalla, com a marca que a clínica já tem.',
			),
			array(
				'id'                => 'presenca',
				'name'              => 'Presença',
				'listCents'         => 480000,
				'amountCents'       => 432000,
				'installments'      => array( 144000, 144000, 144000 ),
				'depositCents'      => 144000,
				'finalPaymentCents' => 288000,
				'scope'             => 'Tudo do Essencial, mais logo, paleta, tipografia, avatar para redes sociais, cartão de visita para até 5 pessoas e brand book.',
			),
			array(
				'id'                => 'completo',
				'name'              => 'Completo',
				'listCents'         => 600000,
				'amountCents'       => 540000,
				'installments'      => array( 180000, 180000, 180000 ),
				'depositCents'      => 180000,
				'finalPaymentCents' => 360000,
				'scope'             => 'Tudo do Presença, mais auditoria do Instagram com 8 modelos de post no Canva, ajuda no Google Meu Negócio, nota do Google no site atualizada todo mês até fevereiro e link e QR code para pedir avaliação.',
			),
		),
		'monthlyCents'              => 19000,
		'monthlyNote'               => 'Plano de sustentação, opcional, depois da entrega: atualizações de segurança do site e da hospedagem e backup, com o site no ar 99% do tempo; até 1 hora por semana de pequenos ajustes de texto, combinados toda semana, sem acumular; o resto custa a hora adicional. Sem fidelidade. Não inclui a hospedagem.',
		'schedule'                  => 'Primeira versão até 10/1/2027 e entrega final, com ajustes, até 31/1/2027, se contrato, primeira parcela e conteúdo chegarem até 12/12/2026. Se algo atrasar, as datas andam junto.',
		'textReview'                => 'Textos revisados por ferramenta com base nas regras de publicidade do conselho de Fonoaudiologia. Não é parecer; a aprovação final é da clínica.',
		'google'                    => 'Ajuda na configuração do Google Meu Negócio (aprovação pelo Google, em algumas semanas); nota do Google no site atualizada uma vez por mês até o 5º dia útil de fevereiro de 2027; link e QR code para pedir avaliação.',
		'additionalHourlyRateCents' => 12000,
		// Three equal payments: on signing, then by the 5th business day of January and of February.
		'installmentDue'            => array( 'Na assinatura do contrato', 'Até o 5º dia útil de janeiro (8/1/2027)', 'Até o 5º dia útil de fevereiro (5/2/2027)' ),
		'payment'                   => 'Três parcelas iguais: a primeira na assinatura do contrato, a segunda até o 5º dia útil de janeiro de 2027 (8/1) e a terceira até o 5º dia útil de fevereiro de 2027 (5/2). Pix ou transferência. Nada é cobrado automaticamente.',
		'contract'                  => 'O aceite nesta página registra a escolha do pacote. O trabalho começa depois do contrato assinado pelas duas partes e da primeira parcela paga.',
		'revisions'                 => 'Duas rodadas de ajustes em cada etapa, reunidas numa lista única. Rodada extra a partir de R$ 300, combinada antes.',
		'extraRoundFromCents'       => 30000,
		'outOfScope'                => 'O que ficar fora do pacote escolhido recebe orçamento próprio antes de começar.',
		'cancellation'              => 'Se o projeto for cancelado depois da primeira parcela, metade dela é devolvida. As parcelas seguintes não são cobradas.',
		'thirdParty'                => 'Pagos direto pela clínica: hospedagem (cerca de R$ 199/ano, ou R$ 25 a R$ 50/mês) e domínio (cerca de R$ 50/ano). Também fora: nome, INPI, placa, receituário, fotos e anúncios.',
	),
);
