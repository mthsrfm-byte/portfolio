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
				'weeks'             => 3,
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
				'weeks'             => 5,
				'listCents'         => 480000,
				'amountCents'       => 432000,
				'installments'      => array( 144000, 144000, 144000 ),
				'depositCents'      => 144000,
				'finalPaymentCents' => 288000,
				'scope'             => 'Tudo do Essencial, mais logo e identidade visual com aplicações.',
			),
			array(
				'id'                => 'completo',
				'name'              => 'Completo',
				'weeks'             => 6,
				'listCents'         => 600000,
				'amountCents'       => 540000,
				'installments'      => array( 180000, 180000, 180000 ),
				'depositCents'      => 180000,
				'finalPaymentCents' => 360000,
				'scope'             => 'Tudo do Presença, mais perfil no Google Meu Negócio, avaliações do Google no site e auditoria do Instagram.',
			),
		),
		'monthlyCents'              => 19000,
		'monthlyNote'               => 'Plano mensal opcional depois da entrega: hospedagem, atualizações e backup, pequenos ajustes de texto e foto, acompanhamento das avaliações do Google. Sem fidelidade.',
		'additionalHourlyRateCents' => 12000,
		// Three equal payments: on signing, then by the 5th business day of January and of February.
		'installmentDue'            => array( 'Na assinatura do contrato', 'Até o 5º dia útil de janeiro (8/1/2027)', 'Até o 5º dia útil de fevereiro (5/2/2027)' ),
		'payment'                   => 'Três parcelas iguais: a primeira na assinatura do contrato, a segunda até o 5º dia útil de janeiro de 2027 (8/1) e a terceira até o 5º dia útil de fevereiro de 2027 (5/2). Pix ou transferência. Nada é cobrado automaticamente.',
		'contract'                  => 'O aceite nesta página registra a escolha do pacote. O trabalho começa depois do contrato assinado pelas duas partes e da primeira parcela paga.',
		'revisions'                 => 'Duas rodadas de ajustes em cada etapa, reunidas numa lista única. Rodada extra a partir de R$ 300, combinada antes.',
		'extraRoundFromCents'       => 30000,
		'outOfScope'                => 'O que ficar fora do pacote escolhido recebe orçamento próprio antes de começar.',
		'cancellation'              => 'Se o projeto for cancelado depois da primeira parcela, metade dela é devolvida. As parcelas seguintes não são cobradas.',
		'thirdParty'                => 'Domínio, hospedagem fora do plano mensal, fotos profissionais e anúncios pagos ficam por conta da clínica.',
	),
);
